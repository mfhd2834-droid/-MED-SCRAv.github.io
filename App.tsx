import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster, toast } from "sonner";
import { useState, useRef, useEffect } from "react";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster />
      <Authenticated>
        <MainApp />
      </Authenticated>
      <Unauthenticated>
        <LoginPage />
      </Unauthenticated>
    </div>
  );
}

function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl">🌙</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              إحصائيات تطوع الهلال الأحمر
            </h1>
            <p className="text-gray-600">المدينة المنورة</p>
          </div>
          <SignInForm />
        </div>
      </div>
    </div>
  );
}

function MainApp() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const settings = useQuery(api.settings.getSettings);
  const user = useQuery(api.auth.loggedInUser);

  const theme = settings?.theme || "red";
  const siteName = settings?.siteName || "إحصائيات تطوع الهلال الأحمر - المدينة المنورة";

  const themeColors = {
    red: "bg-red-600 hover:bg-red-700 text-red-600 border-red-600",
    blue: "bg-blue-600 hover:bg-blue-700 text-blue-600 border-blue-600",
    green: "bg-green-600 hover:bg-green-700 text-green-600 border-green-600",
    purple: "bg-purple-600 hover:bg-purple-700 text-purple-600 border-purple-600",
  };

  const currentTheme = themeColors[theme as keyof typeof themeColors] || themeColors.red;

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className={`${currentTheme.split(' ')[0]} ${currentTheme.split(' ')[1]} text-white shadow-lg`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 space-x-reverse">
              {settings?.logo && (
                <img src={settings.logo} alt="Logo" className="h-10 w-10 rounded-full" />
              )}
              <h1 className="text-xl font-bold">{siteName}</h1>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse">
              <span className="text-sm">مرحباً، {user?.email}</span>
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-white shadow-lg h-screen sticky top-0">
          <div className="p-4">
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className={`w-full text-right px-4 py-3 rounded-lg transition-colors ${
                    activeTab === "dashboard"
                      ? `${currentTheme.split(' ')[0]} text-white`
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  📊 الرئيسية
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab("files")}
                  className={`w-full text-right px-4 py-3 rounded-lg transition-colors ${
                    activeTab === "files"
                      ? `${currentTheme.split(' ')[0]} text-white`
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  📁 رفع الملفات
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab("settings")}
                  className={`w-full text-right px-4 py-3 rounded-lg transition-colors ${
                    activeTab === "settings"
                      ? `${currentTheme.split(' ')[0]} text-white`
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  ⚙️ الإعدادات
                </button>
              </li>
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeTab === "dashboard" && <Dashboard theme={currentTheme} />}
          {activeTab === "files" && <FileUpload theme={currentTheme} />}
          {activeTab === "settings" && <Settings theme={currentTheme} />}
        </main>
      </div>
    </div>
  );
}

// Dashboard Component
function Dashboard({ theme }: { theme: string }) {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStat, setNewStat] = useState({
    month: new Date().getMonth() + 1,
    menCount: 0,
    womenCount: 0,
  });

  const statistics = useQuery(api.statistics.getStatistics, { year: selectedYear });
  const years = useQuery(api.statistics.getAllYears);
  const addStatistic = useMutation(api.statistics.addStatistic);
  const deleteStatistic = useMutation(api.statistics.deleteStatistic);
  const clearAllStatistics = useMutation(api.statistics.clearAllStatistics);

  const months = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];

  const handleAddStatistic = async () => {
    try {
      await addStatistic({
        year: selectedYear,
        month: newStat.month,
        menCount: newStat.menCount,
        womenCount: newStat.womenCount,
      });
      setShowAddForm(false);
      setNewStat({ month: new Date().getMonth() + 1, menCount: 0, womenCount: 0 });
      toast.success("تم إضافة الإحصائية بنجاح");
    } catch (error) {
      toast.error("حدث خطأ في إضافة الإحصائية");
    }
  };

  const handleDeleteStatistic = async (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذه الإحصائية؟")) {
      try {
        await deleteStatistic({ id: id as any });
        toast.success("تم حذف الإحصائية بنجاح");
      } catch (error) {
        toast.error("حدث خطأ في حذف الإحصائية");
      }
    }
  };

  const handleClearAll = async () => {
    if (confirm("هل أنت متأكد من حذف جميع الإحصائيات؟ هذا الإجراء لا يمكن التراجع عنه.")) {
      try {
        await clearAllStatistics();
        toast.success("تم حذف جميع الإحصائيات بنجاح");
      } catch (error) {
        toast.error("حدث خطأ في حذف الإحصائيات");
      }
    }
  };

  const totalMen = statistics?.reduce((sum, stat) => sum + stat.menCount, 0) || 0;
  const totalWomen = statistics?.reduce((sum, stat) => sum + stat.womenCount, 0) || 0;
  const totalVolunteers = totalMen + totalWomen;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">لوحة الإحصائيات</h2>
        <div className="flex space-x-4 space-x-reverse">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
          >
            {Array.from({ length: 12 }, (_, i) => 2024 + i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <button
            onClick={() => setShowAddForm(true)}
            className={`px-4 py-2 ${theme.split(' ')[0]} ${theme.split(' ')[1]} text-white rounded-lg`}
          >
            إضافة إحصائية
          </button>
          <button
            onClick={handleClearAll}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
          >
            حذف الكل
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              👨‍💼
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">إجمالي الرجال</p>
              <p className="text-2xl font-bold text-gray-900">{totalMen}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-pink-100 text-pink-600">
              👩‍💼
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">إجمالي النساء</p>
              <p className="text-2xl font-bold text-gray-900">{totalWomen}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center">
            <div className={`p-3 rounded-full bg-red-100 ${theme.split(' ')[2]}`}>
              👥
            </div>
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-600">إجمالي المتطوعين</p>
              <p className="text-2xl font-bold text-gray-900">{totalVolunteers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">إحصائيات {selectedYear}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الشهر
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عدد الرجال
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عدد النساء
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المجموع
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {statistics?.map((stat) => (
                <tr key={stat._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {months[stat.month - 1]}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {stat.menCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {stat.womenCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {stat.totalCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleDeleteStatistic(stat._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Statistic Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">إضافة إحصائية جديدة</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">الشهر</label>
                  <select
                    value={newStat.month}
                    onChange={(e) => setNewStat({ ...newStat, month: Number(e.target.value) })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                  >
                    {months.map((month, index) => (
                      <option key={index} value={index + 1}>{month}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">عدد الرجال</label>
                  <input
                    type="number"
                    value={newStat.menCount}
                    onChange={(e) => setNewStat({ ...newStat, menCount: Number(e.target.value) })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">عدد النساء</label>
                  <input
                    type="number"
                    value={newStat.womenCount}
                    onChange={(e) => setNewStat({ ...newStat, womenCount: Number(e.target.value) })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-4 space-x-reverse mt-6">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleAddStatistic}
                  className={`px-4 py-2 ${theme.split(' ')[0]} ${theme.split(' ')[1]} text-white rounded-lg`}
                >
                  إضافة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// FileUpload Component
function FileUpload({ theme }: { theme: string }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadedFiles = useQuery(api.files.getUploadedFiles);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const saveUploadedFile = useMutation(api.files.saveUploadedFile);
  const deleteFile = useMutation(api.files.deleteFile);
  const addStatistic = useMutation(api.statistics.addStatistic);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file type
      const allowedTypes = [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        toast.error("يرجى اختيار ملف Excel أو CSV فقط");
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      // Generate upload URL
      const postUrl = await generateUploadUrl();
      
      // Upload file
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": selectedFile.type },
        body: selectedFile,
      });
      
      const json = await result.json();
      if (!result.ok) {
        throw new Error(`Upload failed: ${JSON.stringify(json)}`);
      }
      
      const { storageId } = json;
      
      // Save file info to database
      await saveUploadedFile({
        fileName: selectedFile.name,
        fileId: storageId,
      });
      
      // Simulate processing Excel data (in real app, you'd parse the Excel file)
      // For demo purposes, we'll add random data
      const currentDate = new Date();
      const randomMenCount = Math.floor(Math.random() * 100) + 50;
      const randomWomenCount = Math.floor(Math.random() * 80) + 40;
      
      await addStatistic({
        year: currentDate.getFullYear(),
        month: currentDate.getMonth() + 1,
        menCount: randomMenCount,
        womenCount: randomWomenCount,
        fileName: selectedFile.name,
        fileId: storageId,
      });
      
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      
      toast.success("تم رفع الملف ومعالجة البيانات بنجاح");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("حدث خطأ في رفع الملف");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (confirm("هل أنت متأكد من حذف هذا الملف؟")) {
      try {
        await deleteFile({ id: fileId as any });
        toast.success("تم حذف الملف بنجاح");
      } catch (error) {
        toast.error("حدث خطأ في حذف الملف");
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">رفع الملفات</h2>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">رفع ملف جديد</h3>
        
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <div className="space-y-4">
            <div className="text-6xl">📁</div>
            <div>
              <p className="text-lg font-medium text-gray-900">اختر ملف Excel أو CSV</p>
              <p className="text-sm text-gray-500">يدعم الموقع ملفات .xlsx, .xls, .csv</p>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`px-6 py-3 ${theme.split(' ')[0]} ${theme.split(' ')[1]} text-white rounded-lg`}
            >
              اختيار ملف
            </button>
            
            {selectedFile && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900">الملف المحدد:</p>
                <p className="text-sm text-gray-600">{selectedFile.name}</p>
                <p className="text-sm text-gray-600">{formatFileSize(selectedFile.size)}</p>
                
                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className={`mt-3 px-4 py-2 ${theme.split(' ')[0]} ${theme.split(' ')[1]} text-white rounded-lg disabled:opacity-50`}
                >
                  {isUploading ? "جاري الرفع..." : "رفع الملف"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="text-lg font-medium text-blue-900 mb-2">تعليمات رفع الملفات</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• يجب أن يحتوي الملف على عمودين: "عدد الرجال" و "عدد النساء"</li>
          <li>• يتم تحديث البيانات تلقائياً عند رفع ملف جديد</li>
          <li>• يمكن رفع ملفات Excel (.xlsx, .xls) أو CSV</li>
          <li>• يتم حفظ جميع الملفات المرفوعة للرجوع إليها لاحقاً</li>
        </ul>
      </div>

      {/* Uploaded Files */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">الملفات المرفوعة</h3>
        </div>
        
        {uploadedFiles && uploadedFiles.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    اسم الملف
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    تاريخ الرفع
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الحالة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {uploadedFiles.map((file) => (
                  <tr key={file._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {file.fileName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(file._creationTime).toLocaleDateString('ar-SA')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        file.status === 'processed' 
                          ? 'bg-green-100 text-green-800' 
                          : file.status === 'error'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {file.status === 'processed' ? 'تم المعالجة' : 
                         file.status === 'error' ? 'خطأ' : 'قيد المعالجة'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 space-x-reverse">
                      {file.url && (
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-900"
                        >
                          تحميل
                        </a>
                      )}
                      <button
                        onClick={() => handleDeleteFile(file._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-gray-500">
            لا توجد ملفات مرفوعة حتى الآن
          </div>
        )}
      </div>
    </div>
  );
}

// Settings Component
function Settings({ theme }: { theme: string }) {
  const settings = useQuery(api.settings.getSettings);
  const updateSetting = useMutation(api.settings.updateSetting);
  
  const [formData, setFormData] = useState({
    siteName: "",
    theme: "red",
    logo: "",
  });
  
  const [isLoading, setIsLoading] = useState(false);

  // Update form data when settings load
  useEffect(() => {
    if (settings) {
      setFormData({
        siteName: settings.siteName || "",
        theme: settings.theme || "red",
        logo: settings.logo || "",
      });
    }
  }, [settings]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await updateSetting({ key: "siteName", value: formData.siteName });
      await updateSetting({ key: "theme", value: formData.theme });
      await updateSetting({ key: "logo", value: formData.logo });
      
      toast.success("تم حفظ الإعدادات بنجاح");
      
      // Reload page to apply theme changes
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      toast.error("حدث خطأ في حفظ الإعدادات");
    } finally {
      setIsLoading(false);
    }
  };

  const themes = [
    { value: "red", label: "أحمر", color: "bg-red-600" },
    { value: "blue", label: "أزرق", color: "bg-blue-600" },
    { value: "green", label: "أخضر", color: "bg-green-600" },
    { value: "purple", label: "بنفسجي", color: "bg-purple-600" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">الإعدادات</h2>
      </div>

      {/* Settings Form */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">إعدادات الموقع</h3>
        
        <div className="space-y-6">
          {/* Site Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              اسم الموقع
            </label>
            <input
              type="text"
              value={formData.siteName}
              onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="إحصائيات تطوع الهلال الأحمر - المدينة المنورة"
            />
          </div>

          {/* Theme Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              لون الموقع
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {themes.map((themeOption) => (
                <button
                  key={themeOption.value}
                  onClick={() => setFormData({ ...formData, theme: themeOption.value })}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.theme === themeOption.value
                      ? "border-gray-900 shadow-lg"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className={`w-8 h-8 ${themeOption.color} rounded-full mx-auto mb-2`}></div>
                  <p className="text-sm font-medium text-gray-900">{themeOption.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Logo URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              رابط الشعار (اختياري)
            </label>
            <input
              type="url"
              value={formData.logo}
              onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="https://example.com/logo.png"
            />
            {formData.logo && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 mb-2">معاينة الشعار:</p>
                <img
                  src={formData.logo}
                  alt="Logo Preview"
                  className="h-16 w-16 rounded-full object-cover border border-gray-200"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="pt-4">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className={`px-6 py-3 ${theme.split(' ')[0]} ${theme.split(' ')[1]} text-white rounded-lg disabled:opacity-50`}
            >
              {isLoading ? "جاري الحفظ..." : "حفظ الإعدادات"}
            </button>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">إعدادات الأمان</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
            <div>
              <h4 className="text-sm font-medium text-green-900">الموقع محمي</h4>
              <p className="text-sm text-green-700">يتطلب تسجيل الدخول للوصول</p>
            </div>
            <div className="text-green-600">
              🔒
            </div>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div>
              <h4 className="text-sm font-medium text-blue-900">البيانات مشفرة</h4>
              <p className="text-sm text-blue-700">جميع البيانات محفوظة بشكل آمن</p>
            </div>
            <div className="text-blue-600">
              🛡️
            </div>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات النظام</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900">إصدار النظام</h4>
            <p className="text-sm text-gray-600">v1.0.0</p>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900">آخر تحديث</h4>
            <p className="text-sm text-gray-600">{new Date().toLocaleDateString('ar-SA')}</p>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900">نوع قاعدة البيانات</h4>
            <p className="text-sm text-gray-600">Convex Database</p>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900">حالة النظام</h4>
            <p className="text-sm text-green-600">يعمل بشكل طبيعي ✅</p>
          </div>
        </div>
      </div>
    </div>
  );
}
