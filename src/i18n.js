import React, { createContext, useContext, useEffect, useState } from 'react';

export const LANGS = ['ru', 'en'];
export const DEFAULT_LANG = 'ru';
const STORAGE_KEY = 'lang';

// Порядок выбора языка: ?lang= в адресе → сохранённый выбор → русский.
// Параметр в адресе имеет приоритет, чтобы ссылкой можно было открыть
// конкретную языковую версию независимо от прошлого выбора.
export function detectLang() {
  if (typeof window === 'undefined') return DEFAULT_LANG;
  const fromQuery = new URLSearchParams(window.location.search).get('lang');
  if (fromQuery && LANGS.includes(fromQuery.toLowerCase())) {
    return fromQuery.toLowerCase();
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && LANGS.includes(saved)) return saved;
  } catch (e) {
    /* localStorage недоступен — молча берём язык по умолчанию */
  }
  return DEFAULT_LANG;
}

const DICT = {
  ru: {
    locale: 'ru-RU',
    welcomeTitle: 'Чат по документам',
    welcomeSubtitle: 'Начните диалог',
    sampleTitle: 'Проверка поиска по документам',
    sampleTag: '[Тестовый документ]',
    sample1Question: 'В каком году была создана первая искусственная нейросеть и кто её авторы?',
    sample2Question: 'Из каких компонентов состоит RAG-система?',
    toggleSidebar: 'Показать или скрыть панель',
    roleUser: '👤 Вы',
    roleAssistant: '🤖 ИИ',
    roleError: '❌ Ошибка',
    copyResponse: 'Скопировать ответ',
    sources: '📚 Источники:',
    inputPlaceholder: 'Введите сообщение...',
    sendMessage: 'Отправить сообщение',
    // Боковая панель
    newChat: 'Новый чат',
    uploading: (pct) => `Загрузка... ${pct}%`,
    dropFiles: 'Перетащите или выберите файлы',
    dropFormats: 'Форматы: PDF и документы Word',
    uploadedFiles: 'Загруженные файлы',
    loadingFiles: 'Загрузка файлов...',
    noFiles: 'Файлов нет',
    uploadFirst: 'Загрузите первый файл',
    confirmDelete: 'Удалить этот файл?',
    reindex: 'Повторить обработку файла',
    download: 'Скачать файл',
    deleteFile: 'Удалить файл',
    errListFiles: 'Не удалось получить список файлов с сервера.',
    errBadUploadResponse: 'Сервер вернул некорректный ответ после загрузки файла.',
    errSearchDisabled: 'Файл сохранён, но поиск по файлам отключён на сервере.',
    errUploadHttp: (name, status) => `Не удалось загрузить «${name}» (HTTP ${status}).`,
    errUploadNetwork: (name) => `Не удалось загрузить «${name}»: ошибка соединения.`,
    errDownload: (name, msg) =>
      `Не удалось скачать «${name}». Возможно, файл отсутствует на сервере (${msg}).`,
    errReindex: (msg) => `Не удалось повторно обработать файл (${msg}).`,
  },

  en: {
    locale: 'en-US',
    welcomeTitle: 'Welcome to Chat with documents!',
    welcomeSubtitle: 'Start the conversation!',
    sampleTitle: 'Document search test',
    sampleTag: '[Test document]',
    sample1Question: 'In what year was the first artificial neural network created and who were its creators?',
    sample2Question: 'What components does the RAG system include?',
    toggleSidebar: 'Toggle sidebar',
    roleUser: '👤 You',
    roleAssistant: '🤖 AI',
    roleError: '❌ Error',
    copyResponse: 'Copy response',
    sources: '📚 Sources:',
    inputPlaceholder: 'Enter your message...',
    sendMessage: 'Send message',
    // Sidebar
    newChat: 'Start New Chat',
    uploading: (pct) => `Uploading... ${pct}%`,
    dropFiles: 'Drag or select files',
    dropFormats: 'Formats: PDF and Word documents',
    uploadedFiles: 'Uploaded files',
    loadingFiles: 'Loading files...',
    noFiles: 'No files found',
    uploadFirst: 'Upload your first file',
    confirmDelete: 'Are you sure you want to delete this file?',
    reindex: 'Reindex this file',
    download: 'Download file',
    deleteFile: 'Delete file',
    errListFiles: 'Could not load the file list from the server.',
    errBadUploadResponse: 'The server returned an invalid response after the upload.',
    errSearchDisabled: 'The file was saved, but document search is disabled on the server.',
    errUploadHttp: (name, status) => `Could not upload “${name}” (HTTP ${status}).`,
    errUploadNetwork: (name) => `Could not upload “${name}”: connection error.`,
    errDownload: (name, msg) =>
      `Could not download “${name}”. The file may be missing on the server (${msg}).`,
    errReindex: (msg) => `Could not reindex the file (${msg}).`,
  },
};

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(detectLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next) => {
    if (!LANGS.includes(next)) return;
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      /* приватный режим — выбор просто не переживёт перезагрузку */
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url);
  };

  const t = (key) => {
    const value = DICT[lang][key];
    return value === undefined ? DICT[DEFAULT_LANG][key] : value;
  };

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang вызван вне LangProvider');
  return ctx;
}
