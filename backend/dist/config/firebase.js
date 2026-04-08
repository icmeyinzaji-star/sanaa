"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFirebaseApp = exports.getFirebaseBucket = exports.initializeFirebase = void 0;
const app_1 = require("firebase-admin/app");
const storage_1 = require("firebase-admin/storage");
let firebaseApp = null;
const initializeFirebase = () => {
    if (firebaseApp) {
        return firebaseApp;
    }
    const config = {
        apiKey: "AIzaSyDc-IyKh6o5SoLqunS6bz5hcyWD1wwqWSw",
        authDomain: "sanaa-b049f.firebaseapp.com",
        projectId: "sanaa-b049f",
        storageBucket: "sanaa-b049f.firebasestorage.app",
        messagingSenderId: "351291881271",
        appId: "1:351291881271:web:075664529537fdfe5f8cb2",
        measurementId: "G-FQQHH84GFK"
    };
    if (!config.projectId || !config.storageBucket) {
        throw new Error('Firebase configuration is incomplete. Please check your environment variables.');
    }
    const serviceAccount = {
        projectId: config.projectId,
    };
    firebaseApp = (0, app_1.initializeApp)({
        credential: (0, app_1.cert)(serviceAccount),
        storageBucket: config.storageBucket,
    });
    return firebaseApp;
};
exports.initializeFirebase = initializeFirebase;
const getFirebaseBucket = () => {
    if (!firebaseApp) {
        (0, exports.initializeFirebase)();
    }
    return (0, storage_1.getStorage)(firebaseApp).bucket();
};
exports.getFirebaseBucket = getFirebaseBucket;
const getFirebaseApp = () => {
    if (!firebaseApp) {
        (0, exports.initializeFirebase)();
    }
    return firebaseApp;
};
exports.getFirebaseApp = getFirebaseApp;
exports.default = { initializeFirebase: exports.initializeFirebase, getFirebaseBucket: exports.getFirebaseBucket, getFirebaseApp: exports.getFirebaseApp };
//# sourceMappingURL=firebase.js.map