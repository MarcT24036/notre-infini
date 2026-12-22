
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({

    base: '/notre-infini/',

    devtools: {
        apply: 'serve',
    },

    build: {
        rollupOptions: {
            input: {

                main: resolve(
                    import.meta.dirname, 'index.html'
                ),

                album: resolve(
                    import.meta.dirname, 'album.html'
                ),

                poetry: resolve(
                    import.meta.dirname, 'poetry.html'
                ),

                create: resolve(
                    import.meta.dirname, 'create.html'
                ),

                login: resolve(
                    import.meta.dirname, 'login.html'
                )

            }
        }
    }

});
