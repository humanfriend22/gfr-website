import { defineNuxtConfig } from 'nuxt/config'
import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: "2024-11-01",
    devtools: { enabled: true },
    modules: [
        "@nuxt/image",
    ],
    vite: {
        plugins: [tailwindcss()],
    },
    image: {},
    css: ["@/assets/app.css"],
    runtimeConfig: {
        public: {
            FIREBASE_EMULATOR_PROD: process.env.FIREBASE_EMULATOR_PROD === "true",
            gitCommit: process.env.GIT_COMMIT || "dev",
            // set NUXT_PUBLIC_FIREBASE_API_KEY environment variable
            firebase: {
                apiKey: "AIzaSyDFPQpKDLQt77aN4jtSDSGASQtLiqOl7Qk",
                authDomain: "gael-force-robotics-hf.firebaseapp.com",
                projectId: "gael-force-robotics-hf",
                storageBucket: "gael-force-robotics-hf.firebasestorage.app",
                messagingSenderId: "585677099356",
                appId: "1:585677099356:web:f682381cb210a4abcff199",
            },
        robotevents: "",
        roboteventsDomain: "events.vex.com",
      },
    },
    dir: {
        public: "public",
    },
});
