import { Heart } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function ProfileView({
  isDark,
  onToggleTheme,
}: ProfileViewProps) {
  return (
    <div className="space-y-3.5 sm:space-y-5">
      {/* Header */}
      <header className="flex min-h-[52px] items-center justify-between gap-2.5 sm:min-h-[56px]">
        <div>
          <h1 className="m-0 text-xl font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
            معرفی ما
          </h1>
          <p className="m-0 text-xs text-[#646b84] dark:text-[#93a0bf]">
            آشنایی با تیم شلنگ بند و سازنده برنامه
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <PWAInstallButton compact />
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </header>

      <div className="mx-auto max-w-xl">
        <section
          data-testid="creator-team-card"
          className="overflow-hidden rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:p-6 dark:border dark:border-[#2a385c] dark:bg-[#18213a]"
        >
          <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
            <h2 className="m-0 text-base font-extrabold text-[#1b2a4e] sm:text-lg dark:text-[#f0f3ff]">
              معرفی تیم و سازنده
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#b46b00] dark:text-[#ffc86b]">
              <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ساخت ایران
            </span>
          </div>

          {/* Shilangband Logo Frame (always bright white so logo pops cleanly in both light & dark modes) */}
          <div className="flex flex-col items-center rounded-[22px] border border-[#eceef5] bg-white px-4 py-2.5 text-center sm:rounded-[24px] sm:py-4 dark:border-[#2a385c]">
            <img
              src="/assets/aistudio/image_fc9915a9.png"
              alt="لوگوی تیم شلنگ بند"
              className="h-28 w-28 rounded-[16px] object-contain sm:h-36 sm:w-36 sm:rounded-[18px]"
            />
          </div>

          {/* Exact Team Description */}
          <div className="mt-3 space-y-2 rounded-[20px] bg-[#f4f5fa] p-3.5 text-center sm:mt-4 sm:space-y-2.5 sm:p-4 dark:bg-[#212c4b]">
            <p className="m-0 text-xs leading-6 text-[#454c66] sm:text-sm sm:leading-7 dark:text-[#c5cde3]">
              یک تیم خلاق دوبله دزفولی که تونستن با حمایت مردم دزفول موفق بشن و خنده رو روی لب همه شما بیارن و با زنده نگه داشتن گویش زیبای دزفولی کلمات و اصطلاحات جدید رو یادآوری کنند
            </p>
            <p className="m-0 text-xs leading-6 text-[#454c66] sm:text-sm sm:leading-7 dark:text-[#c5cde3]">
              حالا سعی کردیم با حمایت های شما یک برنامه درست کنیم که وقتی میخوایید بازی شیرین مارک دزفولی رو بازی کنید بدون نیاز به کاغذ و قلم بتونید امتیاز بازیتون رو محاسبه کنید و کارتون خیلی راحت تر بشه
            </p>
          </div>

          {/* Social Links Box */}
          <div
            data-testid="social-links-box"
            className="mt-2.5 rounded-[20px] border border-[#e4e7f2] bg-[#fafbff] p-3 text-center sm:mt-3 sm:p-4 dark:border-[#2a385c] dark:bg-[#131b30]"
          >
            <p className="m-0 mb-2.5 text-xs font-extrabold text-[#1b2a4e] sm:mb-3 sm:text-sm dark:text-[#f0f3ff]">
              در فضای مجازی دنبالمون کنید
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="https://www.instagram.com/sheleng.band?stkn=b2M3YzZyb2w4ZTcz"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="صفحه اینستاگرام شلنگ بند"
                data-testid="social-instagram-link"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[16px] bg-gradient-to-l from-[#f58529] via-[#dd2a7b] to-[#8134af] px-3 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(221,42,123,0.22)] transition-transform duration-150 hover:opacity-95 active:scale-[0.98] sm:min-h-[48px] sm:text-sm"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth="2" />
                  <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2" />
                  <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
                </svg>
                <span>اینستاگرام</span>
              </a>

              <a
                href="https://t.me/shelengband"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="کانال تلگرام شلنگ بند"
                data-testid="social-telegram-link"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[16px] bg-[#229ED9] px-3 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(34,158,217,0.25)] transition-transform duration-150 hover:bg-[#1c8cc2] active:scale-[0.98] sm:min-h-[48px] sm:text-sm"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M21.2 4.6L3.6 11.4c-.9.35-.88 1.63.03 1.94l4.4 1.48 1.68 5.1c.27.81 1.32 1.03 1.9.4l2.44-2.64 4.55 3.35c.72.53 1.75.14 1.94-.74l2.9-14.2c.22-1.08-.8-1.92-1.84-1.52z"
                    fill="currentColor"
                  />
                  <path
                    d="M9.7 14.3L18.4 8.2"
                    stroke="#229ED9"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span>تلگرام</span>
              </a>
            </div>
          </div>

          <p
            data-testid="developer-credit"
            className="m-0 mt-3 border-t border-[#eceef5] pt-2.5 text-center text-xs font-extrabold text-[#454c66] sm:mt-4 sm:pt-3.5 sm:text-sm dark:border-[#2a385c] dark:text-[#c5cde3]"
          >
            برنامه نویس و توسعه دهنده : محمد خرمائی
          </p>
        </section>
      </div>
    </div>
  );
}
