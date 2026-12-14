import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ActiveSection } from '../types';

interface NavbarProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  completedCount: number;
}

const NAV_ITEMS: { id: ActiveSection; label: string }[] = [
  { id: 'tuhfah', label: 'التحفة' },
  { id: 'jazariyyah', label: 'الجزرية' },
  { id: 'tatimmat', label: 'تتمات التجويد' },
  { id: 'lab', label: 'مختبر التجويد' },
  { id: 'quiz', label: 'الاختبارات' },
  { id: 'index', label: 'فهرس المتون' },
];

export default function Navbar({ activeSection, onNavigate, completedCount }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (section: ActiveSection) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E2DC] dark:border-[#252B34] bg-[#FAFAF8]/95 dark:bg-[#111418]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-amiri text-xl sm:text-2xl font-bold tracking-tight text-[#1C1B18] dark:text-[#F1EFEA] hover:text-[#0F5C4D] dark:hover:text-[#34D399] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] rounded"
        >
          حكايات التحفة والجزرية
        </button>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] rounded ${
                  isActive
                    ? 'text-[#0F5C4D] dark:text-[#34D399]'
                    : 'text-[#57534E] dark:text-[#A3A19C] hover:text-[#1C1B18] dark:hover:text-[#F1EFEA]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0F5C4D] dark:bg-[#34D399]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA (plus mobile menu button on small viewports only) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick(completedCount > 0 ? 'jazariyyah' : 'tuhfah')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:text-[#08241C] dark:hover:bg-[#34D399] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F5C4D]"
          >
            {completedCount > 0 ? 'تابع التعلّم' : 'ابدأ الرحلة'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E4E2DC] dark:border-[#2A313C] text-[#1C1B18] dark:text-[#F1EFEA] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E2DC] dark:border-[#252B34] bg-[#FAFAF8] dark:bg-[#111418] px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-right px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0F5C4D]/10 text-[#0F5C4D] dark:bg-[#34D399]/15 dark:text-[#34D399]'
                    : 'text-[#44403C] dark:text-[#D6D3CD] hover:bg-[#F3F2EE] dark:hover:bg-[#1A2029]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleNavClick('tuhfah')}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:text-[#08241C] rounded-lg transition-colors cursor-pointer"
            >
              ابدأ الرحلة الآن
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
