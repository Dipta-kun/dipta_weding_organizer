/* SPA Hash Router */
export class Router {
  constructor() {
    this.routes = {};
    this.current = null;
    window.addEventListener('hashchange', () => this.resolve());
  }

  on(path, handler) {
    this.routes[path] = handler;
    return this;
  }

  resolve() {
    const hash = location.hash.slice(1) || '/';
    const [path, query] = hash.split('?');
    const params = Object.fromEntries(new URLSearchParams(query || ''));

    const handler = this.routes[path] || this.routes['/404'] || this.routes['/'];
    if (handler) {
      this.current = path;
      handler(params);
    }
  }

  navigate(path) {
    location.hash = path;
  }

  start() {
    this.resolve();
  }
}
