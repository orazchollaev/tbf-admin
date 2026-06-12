import "vue-router";

/**
 * Route meta tip genişletmesi — tüm modüllerin route'ları bu tipleri kullanır.
 */
declare module "vue-router" {
  interface RouteMeta {
    /** Sayfanın sarılacağı layout. Tanımsızsa 'default' kabul edilir. */
    layout?: "default" | "blank";
    /** Tarayıcı sekmesi / breadcrumb başlığı. */
    title?: string;
    /** İleride auth guard için: sayfa giriş gerektiriyor mu. */
    requiresAuth?: boolean;
  }
}
