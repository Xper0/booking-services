import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Bookly UI error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center bg-cream px-5 text-center">
          <div className="max-w-lg">
            <div className="font-display text-7xl font-bold text-coral-500">Ой.</div>
            <h1 className="mt-5 text-3xl font-extrabold text-ink">Что-то пошло не так</h1>
            <p className="mt-4 leading-7 text-slate-500">Мы уже разбираемся. Обновите страницу или вернитесь в каталог услуг.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button className="btn-primary" onClick={() => window.location.reload()}>Обновить страницу</button>
              <a className="btn-secondary" href="/">На главную</a>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
