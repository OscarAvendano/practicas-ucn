import {
  Briefcase,
  Building2,
  FileSpreadsheet,
  GraduationCap,
  LogOut,
  Menu,
  UserCheck,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { RolUsuario } from '../models/types';
import { UCN_BRAND } from '../styles/uiTokens';

export type SeccionActiva = 'perfil' | 'vacantes' | 'informes';

interface LayoutProps {
  rol: RolUsuario;
  nombreUsuario: string;
  correoUsuario: string;
  seccion: SeccionActiva;
  onChangeSeccion: (seccion: SeccionActiva) => void;
  onLogout: () => Promise<void>;
  children: ReactNode;
}

const NAV_ITEMS: {
  id: SeccionActiva;
  label: string;
  modulo: string;
  icon: typeof UserCheck;
}[] = [
  {
    id: 'vacantes',
    label: 'Vacantes y postulaciones',
    modulo: 'Módulo 2',
    icon: Briefcase,
  },
  {
    id: 'informes',
    label: 'Informes de práctica',
    modulo: 'Módulo 3',
    icon: FileSpreadsheet,
  },
  {
    id: 'perfil',
    label: 'Perfil registrado',
    modulo: 'Módulo 1',
    icon: UserCheck,
  },
];

export function Layout({
  rol,
  nombreUsuario,
  correoUsuario,
  seccion,
  onChangeSeccion,
  onLogout,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const currentItem = NAV_ITEMS.find((item) => item.id === seccion) ?? NAV_ITEMS[0];

  const handleNavClick = (id: SeccionActiva) => {
    onChangeSeccion(id);
    setMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await onLogout();
    } finally {
      setSigningOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#2a1352] text-white">
      <div>
        <div className="border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0891b2] text-white">
              {rol === 'estudiante' ? (
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Building2 className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold tracking-tight text-white">
                {UCN_BRAND.name}
              </p>
              <p className="truncate text-xs text-purple-200">
                Católica del Norte
              </p>
            </div>
          </div>
        </div>

        <nav className="space-y-1 px-3 py-5" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = seccion === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  active
                    ? 'bg-[#3b1e6d] text-white ring-1 ring-cyan-400/50'
                    : 'text-purple-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-cyan-300' : 'text-purple-200/80'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-lg bg-white/5 px-3 py-2.5">
          <p className="truncate text-sm font-medium text-white">{nombreUsuario}</p>
          <p className="truncate text-xs text-purple-200">{correoUsuario}</p>
          <p className="mt-1 text-xs font-medium text-cyan-300">
            Perfil: {rol === 'estudiante' ? 'Estudiante' : 'Empresa'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15 disabled:opacity-60 whitespace-nowrap"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{signingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-white text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-purple-100 hover:bg-white/10"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-slate-50/70">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="truncate">{UCN_BRAND.institution}</span>
                <span aria-hidden="true">/</span>
                <span className="whitespace-nowrap font-medium text-[#0891b2]">
                  {currentItem.modulo}
                </span>
              </div>
              <h1 className="truncate text-lg font-semibold text-[#3b1e6d] sm:text-xl">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-3 text-right sm:flex">
            <div>
              <p className="text-sm font-medium text-slate-900">{nombreUsuario}</p>
              <p className="text-xs text-slate-500">
                {rol === 'estudiante' ? 'Cuenta de Estudiante' : 'Cuenta de Empresa'}
              </p>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
