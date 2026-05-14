// src/components/admin/AdminSidebar.tsx
import React, { useState } from 'react';
import {
  X, LayoutDashboard, Users, Settings,
  LogOut, Shield, Building2, Key,
  ClipboardList, Network, FilePlus, Stethoscope,
  FileText, ChevronDown,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

interface AdminSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

interface NavChild {
  id: string;
  name: string;
  icon: React.ElementType;
  path: string;
  badge?: string | number;
  badgeType?: 'count' | 'new';
}

interface NavItem {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  path?: string;
  children?: NavChild[];
}

const sidebarVariants: Variants = {
  open:   { x: 0,       transition: { type: 'spring', stiffness: 260, damping: 28 } },
  closed: { x: '-100%', transition: { type: 'spring', stiffness: 260, damping: 28 } },
};

const itemVariants: Variants = {
  hidden:  { x: -16, opacity: 0 },
  visible: (i: number) => ({
    x: 0, opacity: 1,
    transition: { delay: i * 0.04, type: 'spring', stiffness: 200 },
  }),
};

const submenuVariants: Variants = {
  closed: { height: 0,      opacity: 0, transition: { duration: 0.22, ease: 'easeInOut' } },
  open:   { height: 'auto', opacity: 1, transition: { duration: 0.26, ease: 'easeInOut' } },
};

const navItems: NavItem[] = [
  {
    id: 'overview',
    name: 'Overview',
    icon: LayoutDashboard,
    color: 'text-violet-400',
    path: '/admin/dashboard',
  },
  {
    id: 'administrative',
    name: 'Administrative',
    icon: Building2,
    color: 'text-sky-400',
    children: [
      { id: 'users',       name: 'User Management',     icon: Users,         path: '/admin/users',       badge: 12,    badgeType: 'count' },
      { id: 'roles',       name: 'Roles & Permissions', icon: Key,           path: '/admin/roles' },
      { id: 'audit',       name: 'Audit Logs',          icon: ClipboardList, path: '/admin/audit',       badge: 'New', badgeType: 'new' },
      { id: 'departments', name: 'Departments',         icon: Network,       path: '/admin/departments' },
    ],
  },
  {
    id: 'entry-from',
    name: 'Entry From',
    icon: FilePlus,
    color: 'text-pink-400',
    children: [
      { id: 'entry-patient',   name: 'Entry Patient',   icon: Stethoscope, path: '/admin/entry-patient' },
      { id: 'patient-records', name: 'Patient Records', icon: FileText,    path: '/admin/patient-records' },
    ],
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: Settings,
    color: 'text-gray-400',
    path: '/admin/settings',
  },
];

// Auto-detect which groups should be open based on current pathname
function getInitialOpenGroups(pathname: string): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  for (const item of navItems) {
    if (item.children?.some(c => pathname.startsWith(c.path))) {
      result[item.id] = true;
    }
  }
  return result;
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const AdminSidebar: React.FC<AdminSidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  // Open the parent group on first render if a child is already the active route
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
    () => getInitialOpenGroups(location.pathname),
  );

  const handleLogout = () => { logout(); navigate('/signin'); };

  const toggleGroup = (id: string) =>
    setOpenGroups(prev => ({ ...prev, [id]: !prev[id] }));

  const isActive      = (path?: string) => !!path && location.pathname.startsWith(path);
  const isChildActive = (item: NavItem) =>
    item.children?.some(c => location.pathname.startsWith(c.path)) ?? false;

  return (
    <motion.aside
      variants={sidebarVariants}
      initial="open"
      animate={sidebarOpen ? 'open' : 'closed'}
      className="fixed left-0 top-0 z-40 h-screen w-72 flex flex-col shadow-2xl overflow-hidden"
      style={{
        background:  'linear-gradient(160deg, #0f0f1a 0%, #12121f 50%, #0d0d18 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Ambient glow orbs */}
      <div className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)' }} />
      <div className="pointer-events-none absolute -bottom-16 -right-16 w-48 h-48 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)' }} />

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-6"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="flex items-center gap-3"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              boxShadow:  '0 0 20px rgba(139,92,246,0.4)',
            }}
          >
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">BGISP</h2>
          </div>
        </motion.div>

        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-white/30 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* ── Nav ── */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto scrollbar-none">
        {navItems.map((item, idx) => {
          const hasChildren  = !!item.children?.length;
          const groupOpen    = !!openGroups[item.id];
          const childActive  = isChildActive(item);
          // Highlight parent when open OR when a child is the current route
          const parentActive = hasChildren && (groupOpen || childActive);
          const leafActive   = !hasChildren && isActive(item.path);

          return (
            <motion.div key={item.id} custom={idx} initial="hidden" animate="visible" variants={itemVariants}>

              {/* ── Parent row ── */}
              <button
                onClick={() =>
                  hasChildren
                    ? toggleGroup(item.id)
                    : (navigate(item.path!), setSidebarOpen(false))
                }
                className={`
                  w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-0.5
                  text-sm font-medium transition-all duration-200 relative
                  ${leafActive
                    ? 'text-white'
                    : parentActive
                    ? 'text-white/85'
                    : 'text-white/40 hover:text-white/75 hover:bg-white/[0.04]'}
                `}
                style={
                  leafActive
                    ? {
                        background: 'linear-gradient(90deg, rgba(139,92,246,0.22), rgba(236,72,153,0.1))',
                        border:     '1px solid rgba(139,92,246,0.28)',
                      }
                    : parentActive
                    ? {
                        background: 'rgba(139,92,246,0.12)',
                        border:     '1px solid rgba(139,92,246,0.2)',
                      }
                    : {}
                }
              >
                {/* Active left bar — leaf items only */}
                {leafActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-[55%] rounded-r-sm"
                    style={{ background: 'linear-gradient(to bottom, #8b5cf6, #ec4899)' }}
                  />
                )}

                {/* Icon bubble */}
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                  style={
                    leafActive || parentActive
                      ? { background: 'rgba(139,92,246,0.22)' }
                      : { background: 'transparent' }
                  }
                >
                  <item.icon
                    className={`w-4 h-4 ${leafActive || parentActive ? 'text-violet-400' : item.color}`}
                  />
                </span>

                <span className="flex-1 text-left">{item.name}</span>

                {hasChildren && (
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      groupOpen ? 'rotate-180 text-violet-400' : 'text-white/25'
                    }`}
                  />
                )}
              </button>

              {/* ── Sub-menu ── */}
              {hasChildren && (
                <AnimatePresence initial={false}>
                  {groupOpen && (
                    <motion.div
                      key="submenu"
                      initial="closed"
                      animate="open"
                      exit="closed"
                      variants={submenuVariants}
                      className="overflow-hidden"
                    >
                      {item.children!.map((child, ci) => {
                        const childIsActive = location.pathname.startsWith(child.path);
                        return (
                          <motion.button
                            key={child.id}
                            initial={{ x: -8, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: ci * 0.04 }}
                            onClick={() => { navigate(child.path); setSidebarOpen(false); }}
                            className={`
                              w-full flex items-center gap-2 pl-10 pr-3 py-2 rounded-lg mb-0.5
                              text-[13px] transition-all duration-150 relative
                              ${childIsActive
                                ? 'text-violet-300 bg-violet-500/10'
                                : 'text-white/35 hover:text-white/65 hover:bg-white/[0.03]'}
                            `}
                          >
                            {/* Dot indicator */}
                            <span
                              className="absolute left-[26px] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full transition-colors"
                              style={{ background: childIsActive ? '#8b5cf6' : 'rgba(255,255,255,0.18)' }}
                            />
                            <child.icon className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="flex-1 text-left">{child.name}</span>

                            {child.badge !== undefined && (
                              <span
                                className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                                style={
                                  child.badgeType === 'new'
                                    ? { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }
                                    : { background: 'rgba(139,92,246,0.2)',  color: '#c084fc', border: '1px solid rgba(139,92,246,0.25)' }
                                }
                              >
                                {child.badge}
                              </span>
                            )}
                          </motion.button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </motion.div>
          );
        })}
      </nav>

      {/* ── Footer / User card ── */}
      <motion.div
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="px-4 py-4"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div
            className="w-9 h-9 rounded-[10px] flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}
          >
            {user?.username?.charAt(0)?.toUpperCase() ?? 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.username ?? 'Admin User'}</p>
            <p className="text-[11px] text-white/30 font-mono truncate">{user?.email ?? 'admin@example.com'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-red-400 transition-colors"
            style={{ background: 'transparent' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.12)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </motion.aside>
  );
};

export default AdminSidebar;