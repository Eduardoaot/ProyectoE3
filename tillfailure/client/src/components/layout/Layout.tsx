import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ReportProblemButton, ReportProblemModal } from './ReportProblem';
import { Toast } from '../ui/Toast';

/**
 * The new page mounts right away and fades in with a CSS animation. There is no exit
 * animation: waiting for the old page to leave (AnimatePresence mode="wait") could leave
 * the screen blank. CSS runs on the compositor, so a busy main thread (a 3D scene
 * compiling its shaders) cannot leave the page stuck at opacity 0.
 */
export function Layout() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" key={pathname} className="flex-1 animate-pageIn pt-16 motion-reduce:animate-none">
        <Outlet />
      </main>
      <Footer />
      <ReportProblemButton />
      <ReportProblemModal />
      <Toast />
    </div>
  );
}
