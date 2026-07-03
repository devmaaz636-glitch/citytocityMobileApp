// config/bulkupload.js
import { collection, doc, setDoc } from "firebase/firestore";
import { restaurants } from "../store/restaurants";
import { db } from "./firebaseConfig";

const uploadData = async () => {
  try {
    for (let i = 0; i < restaurants.length; i++) {
      const restaurant = restaurants[i];

      await setDoc(
        doc(collection(db, "restaurants"), `restaurant_${i + 1}`),
        restaurant
      );
    }

    console.log("Restaurants uploaded to Firebase ✅");
  } catch (error) {
    console.log("Upload error ❌", error);
  }
};

export default uploadData;
