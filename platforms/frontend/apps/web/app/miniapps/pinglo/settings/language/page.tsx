'use client';

import { Languages, MessageCircle, Users, Phone, MoreVertical, Check } from 'lucide-react';
import { useState } from 'react';

const AppLanguage = () => {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [languages] = useState([
    { code: 'en', name: 'English', region: 'English (US)' },
    { code: 'es', name: 'Spanish', region: 'Español (España)' },
    { code: 'es-419', name: 'Spanish', region: 'Español (Latinoamérica)' },
    { code: 'fr', name: 'French', region: 'Français (France)' },
    { code: 'de', name: 'German', region: 'Deutsch (Deutschland)' },
    { code: 'it', name: 'Italian', region: 'Italiano (Italia)' },
    { code: 'pt', name: 'Portuguese', region: 'Português (Brasil)' },
    { code: 'pt-PT', name: 'Portuguese', region: 'Português (Portugal)' },
    { code: 'ru', name: 'Russian', region: 'Русский (Россия)' },
    { code: 'ja', name: 'Japanese', region: '日本語 (日本)' },
    { code: 'ko', name: 'Korean', region: '한국어 (대한민국)' },
    { code: 'zh-CN', name: 'Chinese', region: '简体中文 (中国)' },
    { code: 'zh-TW', name: 'Chinese', region: '繁體中文 (台灣)' },
    { code: 'ar', name: 'Arabic', region: 'العربية (العالم العربي)' },
    { code: 'hi', name: 'Hindi', region: 'हिन्दी (भारत)' },
    { code: 'tr', name: 'Turkish', region: 'Türkçe (Türkiye)' },
    { code: 'vi', name: 'Vietnamese', region: 'Tiếng Việt (Việt Nam)' },
    { code: 'th', name: 'Thai', region: 'ไทย (ประเทศไทย)' },
    { code: 'id', name: 'Indonesian', region: 'Bahasa Indonesia (Indonesia)' }
  ]);

  const handleLanguageChange = (code: string) => {
    setSelectedLanguage(code);
    // In a real app, this would update the app's language
    alert(`Language changed to ${languages.find(lang => lang.code === code)?.region}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">App Language</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Language List */}
      <div className="flex-1 overflow-y-auto bg-white mt-2">
        <div className="divide-y">
          {languages.map((language) => (
            <div 
              key={language.code}
              className={`p-4 flex items-center justify-between ${
                selectedLanguage === language.code ? 'bg-blue-50' : 'hover:bg-gray-50'
              }`}
              onClick={() => handleLanguageChange(language.code)}
            >
              <div>
                <h3 className="font-medium">{language.name}</h3>
                <p className="text-sm text-gray-500">{language.region}</p>
              </div>
              {selectedLanguage === language.code && (
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Info Section */}
      <div className="p-4 bg-white border-t">
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-2">About language settings:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Pinglo will be displayed in the selected language</li>
            <li>Some languages might have incomplete translations</li>
            <li>Changes will take effect immediately</li>
            <li>Messages you send will remain in the language you typed them</li>
          </ul>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Languages className="w-6 h-6" />
          <span className="text-xs mt-1">Language</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default AppLanguage;