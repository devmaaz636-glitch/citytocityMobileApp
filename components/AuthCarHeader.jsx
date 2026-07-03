import { View, Image } from "react-native";
import signninImage from "../assets/images/signnin.png";

export default function AuthCarHeader() {
  return (
    <View className="items-center mb-4">
      <Image
        source={signninImage}
        resizeMode="contain"
        style={{ width: 220, height: 140 }}
      />
    </View>
  );
}
