import { App } from 'firebase-admin/app';
export interface FirebaseConfig {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
    measurementId: string;
}
export declare const initializeFirebase: () => App;
export declare const getFirebaseBucket: () => import("@google-cloud/storage").Bucket;
export declare const getFirebaseApp: () => App;
declare const _default: {
    initializeFirebase: () => App;
    getFirebaseBucket: () => import("@google-cloud/storage").Bucket;
    getFirebaseApp: () => App;
};
export default _default;
//# sourceMappingURL=firebase.d.ts.map