'use client';
import React from 'react';

export type Lang = 'en' | 'es';

const dict = {
  en: {
    // navegación / acciones
    debts: 'Debts',
    list: 'List',
    create: 'Create',
    login: 'Login',
    logout: 'Logout',
    save: 'Save',
    filters: 'Filters',
    status: 'Status',
    pending: 'Pending',
    paid: 'Paid',
    reload: 'Reload',
    delete: 'Delete',
    pay: 'Pay',
    details: 'Details',
    cancel: 'Cancel',

    // campos / etiquetas
    title: 'Title',
    description: 'Description',
    amount: 'Amount',
    due: 'Due',
    dueDate: 'Due date',
    email: 'Email',
    password: 'Password',
    fullName: 'Full name',

    // feedback UI
    loading: 'Loading…',
    noResults: 'No results.',
    totalPaid: 'Total paid',
    pendingBalance: 'Pending balance',

    // auth extra
    register: 'Register',
    haveAccount: 'Already have an account?',
    noAccount: "Don't have an account?",
    fillDebtForm: "Complete the following fields to create a new debt.",
    titleHint: "A short, clear name for the debt.",
    dueDateHint: "Select a due date for this debt.",
    search: "Search...",
    all: "All",
    min: "Min",
    max: "Max",
    sort: "Sort",
    count: "Count",
    confirmPay: "Mark as paid?",
    errorPay: "Error paying debt",
    markAsPaid: "Mark as paid",
    processing: "Processing…",
    amountHint: "Usa punto como separador decimal (p. ej., 120.50).",
    export: 'Export',
    exportCsv: 'Export CSV',
    exportJson: 'Export JSON',
    downloading: 'Downloading…',
    exportError: 'Error exporting file.',
  },
  es: {
    // navegación / acciones
    debts: 'Deudas',
    list: 'Listado',
    create: 'Crear',
    login: 'Ingresar',
    logout: 'Salir',
    save: 'Guardar',
    filters: 'Filtros',
    status: 'Estado',
    pending: 'Pendiente',
    paid: 'Pagada',
    reload: 'Recargar',
    delete: 'Eliminar',
    pay: 'Pagar',
    details: 'Detalles',
    cancel: 'Cancelar',


    // campos / etiquetas
    title: 'Título',
    description: 'Descripción',
    amount: 'Monto',
    due: 'Vence',
    dueDate: 'Fecha de vencimiento',
    email: 'Correo',
    password: 'Contraseña',
    fullName: 'Nombre completo',

    // feedback UI
    loading: 'Cargando…',
    noResults: 'Sin resultados.',
    totalPaid: 'Total pagado',
    pendingBalance: 'Saldo pendiente',

    // auth extra
    register: 'Registrar',
    haveAccount: '¿Ya tienes cuenta?',
    noAccount: '¿No tienes cuenta?',
    fillDebtForm: "Completa los siguientes campos para crear una nueva deuda.",
    titleHint: "Un nombre corto y claro para la deuda.",
    dueDateHint: "Selecciona una fecha de vencimiento para esta deuda.",
    search: "Buscar...",
    all: "Todos",
    min: "Mín.",
    max: "Máx.",
    sort: "Ordenar",
    count: "Cantidad",
    confirmPay: "¿Marcar como pagada?",
    errorPay: "Error al pagar la deuda",
    markAsPaid: "Marcar como pagada",
    processing: "Procesando…",
    amountHint: "Use a dot as the decimal separator (e.g., 120.50).",
    export: 'Exportar',
    exportCsv: 'Exportar CSV',
    exportJson: 'Exportar JSON',
    downloading: 'Descargando…',
    exportError: 'Error exportando archivo.',
    
  },
} as const;

type Keys = keyof typeof dict['en'];

type Ctx = {
  lang: Lang;
  t: (k: Keys) => string;
  setLang: (l: Lang) => void;
};

const I18nContext = React.createContext<Ctx | null>(null);

export default function I18nProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLang] = React.useState<Lang>(initialLang);

  React.useEffect(() => {
    try { localStorage.setItem('lang', lang); } catch {}
  }, [lang]);

  const t = React.useCallback((k: Keys) => dict[lang][k] ?? k, [lang]);

  return (
    <I18nContext.Provider value={{ lang, t, setLang }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = React.useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
