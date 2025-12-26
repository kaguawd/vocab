
import React, { useState, useEffect } from 'react';
import { Camera, BookOpen, Brain, List, Plus, Trash2, Home, Sparkles, Upload, Save, X } from 'lucide-react';
import { VocabularyItem, AppMode } from './types';
import { extractVocabFromImage } from './services/geminiService';
import PracticeSession from './components/PracticeSession';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);
  const [vocabList, setVocabList] = useState<VocabularyItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // State cho thêm từ thủ công
  const [manualWord, setManualWord] = useState({ english: '', meaning: '', pos: '', trans: '' });

  // Tải dữ liệu từ LocalStorage khi mở web
  useEffect(() => {
    const saved = localStorage.getItem('vocab_master_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setVocabList(parsed);
        }
      } catch (e) {
        console.error("Lỗi tải dữ liệu lưu trữ");
      }
    }
  }, []);

  // Tự động lưu trữ mỗi khi danh sách thay đổi
  useEffect(() => {
    localStorage.setItem('vocab_master_data', JSON.stringify(vocabList));
  }, [vocabList]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    setStatusMessage('Đang lọc sạch từ vựng từ ảnh...');

    try {
      const file = files[0];
      const reader = new FileReader();
      
      const fileLoaded = new Promise<string>((resolve) => {
        reader.onload = (e) => {
          const result = e.target?.result as string;
          resolve(result.split(',')[1]);
        };
      });
      
      reader.readAsDataURL(file);
      const base64 = await fileLoaded;
      
      const newItems = await extractVocabFromImage(base64);
      if (newItems.length === 0) {
        alert("Không tìm thấy từ vựng rõ ràng trong ảnh. Vui lòng thử ảnh khác.");
      } else {
        setVocabList(prev => [...newItems, ...prev]);
        setStatusMessage(`Đã thêm thành công ${newItems.length} từ vựng sạch!`);
        setTimeout(() => setStatusMessage(''), 3000);
        setMode(AppMode.LIST);
      }
    } catch (error) {
      setStatusMessage('Lỗi xử lý. Vui lòng kiểm tra kết nối mạng.');
    } finally {
      setIsProcessing(false);
    }
  };

  const addManualWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualWord.english || !manualWord.meaning) {
      alert("Vui lòng nhập đủ Từ và Nghĩa!");
      return;
    }

    const newItem: VocabularyItem = {
      id: `manual-${Date.now()}`,
      english: manualWord.english.trim(),
      meaning: manualWord.meaning.trim(),
      partOfSpeech: manualWord.pos.trim(),
      transcription: manualWord.trans.trim(),
    };

    setVocabList(prev => [newItem, ...prev]);
    setManualWord({ english: '', meaning: '', pos: '', trans: '' });
    setStatusMessage(`Đã lưu: ${newItem.english}`);
    setTimeout(() => setStatusMessage(''), 2000);
  };

  const removeWord = (id: string) => {
    setVocabList(prev => prev.filter(item => item.id !== id));
  };

  const clearAll = () => {
    if (confirm('Xóa sạch toàn bộ danh sách từ vựng hiện tại?')) {
      setVocabList([]);
      localStorage.removeItem('vocab_master_data');
    }
  };

  const startPractice = () => {
    if (vocabList.length === 0) {
      alert("Danh sách trống! Vui lòng thêm từ trước.");
      return;
    }
    setMode(AppMode.PRACTICE);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setMode(AppMode.HOME)}
          >
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <Brain size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">VocabMaster AI</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              {vocabList.length} từ
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        
        {statusMessage && (
          <div className="mb-6 bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <Sparkles size={18} />
            <p className="text-sm font-medium">{statusMessage}</p>
          </div>
        )}

        {mode === AppMode.HOME && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Brain size={160} />
              </div>
              <h2 className="text-4xl font-extrabold mb-4 relative z-10">Học Từ Vựng</h2>
              <p className="text-slate-300 text-lg mb-8 max-w-lg relative z-10">
                Quét ảnh hoặc thêm từ thủ công. Dữ liệu sẽ được tự động lưu vĩnh viễn trên trình duyệt của bạn.
              </p>
              <div className="flex flex-wrap gap-4 relative z-10">
                <button 
                  onClick={startPractice}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xl active:scale-95 text-lg"
                >
                  <Brain size={24} />
                  Luyện tập ngay
                </button>
                <button 
                  onClick={() => setMode(AppMode.MANUAL)}
                  className="bg-white text-slate-900 px-6 py-4 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg hover:bg-slate-50"
                >
                  <Plus size={20} />
                  Thêm từ tay
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div 
                onClick={() => setMode(AppMode.LIST)}
                className="group bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer"
              >
                <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <List size={32} />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Danh sách đã lưu</h3>
                <p className="text-slate-500">Quản lý và chỉnh sửa toàn bộ kho từ vựng cá nhân của bạn.</p>
              </div>

              <div 
                className="group bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer"
                onClick={() => document.getElementById('footer-camera-input')?.click()}
              >
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Camera size={32} />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Quét ảnh mới</h3>
                <p className="text-slate-500">Dùng AI tự động lọc từ vựng từ ảnh chụp bảng hoặc sách bài tập.</p>
              </div>
            </div>
          </div>
        )}

        {mode === AppMode.MANUAL && (
          <div className="max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Thêm từ mới</h2>
              <button onClick={() => setMode(AppMode.HOME)} className="text-slate-400 hover:text-slate-600 p-2">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={addManualWord} className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Tiếng Anh *</label>
                  <input 
                    type="text" required autoFocus
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
                    placeholder="Nhập từ hoặc cụm từ..."
                    value={manualWord.english}
                    onChange={(e) => setManualWord({...manualWord, english: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Nghĩa tiếng Việt *</label>
                  <input 
                    type="text" required
                    className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
                    placeholder="Giải nghĩa ngắn gọn..."
                    value={manualWord.meaning}
                    onChange={(e) => setManualWord({...manualWord, meaning: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Loại từ (n, v, adj...)</label>
                    <input 
                      type="text"
                      className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
                      placeholder="Ví dụ: adj"
                      value={manualWord.pos}
                      onChange={(e) => setManualWord({...manualWord, pos: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Phiên âm</label>
                    <input 
                      type="text"
                      className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none transition-all"
                      placeholder="/.../"
                      value={manualWord.trans}
                      onChange={(e) => setManualWord({...manualWord, trans: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              <div className="pt-6 flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
                >
                  <Save size={20} /> Lưu từ này
                </button>
                <button 
                  type="button"
                  onClick={() => setMode(AppMode.LIST)}
                  className="px-6 bg-slate-100 text-slate-600 font-bold py-4 rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Xong
                </button>
              </div>
            </form>
          </div>
        )}

        {mode === AppMode.LIST && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <List className="text-indigo-600" /> Thư viện của tôi
              </h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => setMode(AppMode.MANUAL)}
                  className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-slate-50 transition-all"
                >
                  <Plus size={16} /> Thêm tay
                </button>
                <button 
                  onClick={clearAll}
                  className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-red-100 transition-all flex items-center gap-2"
                >
                  <Trash2 size={16} /> Xóa sạch
                </button>
              </div>
            </div>

            {vocabList.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-16 text-center">
                <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BookOpen size={48} className="text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Chưa có từ vựng</h3>
                <p className="text-slate-500 mb-8 max-w-xs mx-auto">Vui lòng thêm từ thủ công hoặc quét ảnh để bắt đầu học.</p>
                <button 
                  onClick={() => setMode(AppMode.MANUAL)}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  Thêm từ đầu tiên
                </button>
              </div>
            ) : (
              <div className="grid gap-3">
                {vocabList.map((item) => (
                  <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between group hover:border-indigo-300 hover:shadow-md transition-all">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-lg text-slate-800">{item.english}</span>
                        {item.partOfSpeech && (
                          <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase border border-slate-200">
                            {item.partOfSpeech}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 font-mono tracking-wide">{item.transcription}</p>
                    </div>
                    <div className="flex-1 px-4 text-slate-700 font-semibold border-l-2 border-slate-50">
                      {item.meaning}
                    </div>
                    <button 
                      onClick={() => removeWord(item.id)}
                      className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === AppMode.PRACTICE && (
          <div className="animate-in fade-in zoom-in-95">
            <div className="mb-6 flex items-center gap-4">
               <button 
                onClick={() => setMode(AppMode.HOME)}
                className="text-slate-500 hover:text-slate-800 font-bold flex items-center gap-2 p-2 hover:bg-slate-100 rounded-lg transition-all"
              >
                <Home size={20} /> Trang chủ
              </button>
              <div className="h-6 w-px bg-slate-200"></div>
              <h2 className="text-xl font-bold text-slate-800">Đang kiểm tra {vocabList.length} từ</h2>
            </div>
            <PracticeSession 
              words={[...vocabList].sort(() => Math.random() - 0.5)} 
              onFinish={() => {
                alert('Hoàn thành! Bạn đã ôn tập xong toàn bộ danh sách!');
                setMode(AppMode.HOME);
              }}
            />
          </div>
        )}
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-around items-center z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
        <button 
          onClick={() => setMode(AppMode.HOME)}
          className={`flex flex-col items-center gap-1 transition-all ${mode === AppMode.HOME ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Home size={24} />
          <span className="text-[10px] font-bold uppercase">Home</span>
        </button>
        <button 
          onClick={() => setMode(AppMode.LIST)}
          className={`flex flex-col items-center gap-1 transition-all ${mode === AppMode.LIST ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <List size={24} />
          <span className="text-[10px] font-bold uppercase">Bộ từ</span>
        </button>
        
        <div className="relative -top-8">
           <label className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-400 cursor-pointer active:scale-90 transition-all border-4 border-white group">
            <Camera size={28} className="group-hover:rotate-12 transition-transform" />
            <input id="footer-camera-input" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>

        <button 
          onClick={startPractice}
          className={`flex flex-col items-center gap-1 transition-all ${mode === AppMode.PRACTICE ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Brain size={24} />
          <span className="text-[10px] font-bold uppercase">Học</span>
        </button>
        <button 
          onClick={() => setMode(AppMode.MANUAL)}
          className={`flex flex-col items-center gap-1 transition-all ${mode === AppMode.MANUAL ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Plus size={24} />
          <span className="text-[10px] font-bold uppercase">Thêm</span>
        </button>
      </nav>

      {/* Loading Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-white p-10 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm">
            <div className="relative mb-8">
              <div className="w-16 h-16 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
              <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600" size={24} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Đang làm sạch dữ liệu</h2>
            <p className="text-slate-500 text-sm">{statusMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
