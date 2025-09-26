// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDOJygkPShQnIK9a-nhpzrJzGW7IqQBCaY",
  authDomain: "studio-7601033125-df63e.firebaseapp.com",
  projectId: "studio-7601033125-df63e",
  storageBucket: "studio-7601033125-df63e.appspot.com",
  messagingSenderId: "876910205935",
  appId: "1:876910205935:web:81473c2108c039d360741a"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export default app;
