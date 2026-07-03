import { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  FlatList,
  Dimensions,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import onboarding1 from "../assets/images/onboarding1.png";
import onboarding2 from "../assets/images/onboarding2.png";
import onboarding3 from "../assets/images/onboarding3.png";

const { width } = Dimensions.get("window");

// 👉 Swap title/description text for screens 2 & 3 here later.
// Layout & styling stay identical across all three.
const ONBOARDING_DATA = [
  {
    id: "1",
    image: onboarding1,
    titlePrefix: "Welcome to",
    titleHighlight: "Sawari.pk",
    description:
      "Your Journey Starts Here. Get ready to embark on a hassle-free travel experience with Sawari.pk. From booking to boarding, we've got all your travel needs covered.",
  },
  {
    id: "2",
    image: onboarding2,
    titlePrefix: "Explore, Book,",
    titleHighlight: "Go!",
    description:
      "Your Ultimate Travel Companion Discover the easiest way to plan your travels with Sawari.pk. Explore destinations, book tickets, and experience travel like never before.",
  },
  {
    id: "3",
    image: onboarding3,
    titlePrefix: "Connecting",
    titleHighlight: "Destinations",
    description:
      "Your Gateway to Seamless Travel Sawari.pk connects you to the places you want to go. Join us on a journey where travel is not just a destination, but an experience to cherish.",
  },
];

export default function Onboarding() {
  const router = useRouter();
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < ONBOARDING_DATA.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      router.push("/signup");
    }
  };

  const renderItem = ({ item }) => (
    <View style={{ width }} className="flex-1 bg-white">
      {/* Hero image */}
      <View className="mt-2">
        <Image
          source={item.image}
          resizeMode="cover"
          style={{ width, height: 370 }}
        />
      </View>

      {/* Text content */}
      <View className="flex-1 px-6 pt-10">
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={1}
          className="text-3xl leading-9 font-bold text-gray-900 mb-3"
        >
          {item.titlePrefix}{" "}
          <Text className="text-green-600">{item.titleHighlight}</Text>
        </Text>

        <Text className="text-base leading-6 text-gray-500">
          {item.description}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Skip */}
      <View className="items-end px-7 pt-12 pb-4">
        <TouchableOpacity onPress={() => router.push("/signin")}>
          <Text className="text-gray-400 text-base">Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slides */}
      <View className="h-5" />
      <FlatList
        ref={flatListRef}
        horizontal
        pagingEnabled
        data={ONBOARDING_DATA}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width));
        }}
      />

      {/* Footer: dots + next button */}
      <View className="flex-row items-center justify-between px-6 pb-8 pt-4">
        <View className="flex-row items-center">
          {ONBOARDING_DATA.map((_, i) => (
            <View
              key={i}
              className={`h-2 rounded-full mr-1.5 ${
                i === currentIndex
                  ? "w-6 bg-green-600"
                  : "w-2 bg-green-100"
              }`}
            />
          ))}
        </View>

        <View
          className="rounded-full items-center justify-center"
          style={{
            backgroundColor: "#F0F0F0",
            padding: 7,
          }}
        >
          <TouchableOpacity
            onPress={handleNext}
            className="w-[40px] h-[40px] rounded-full bg-green-600 items-center justify-center"
          >
            <Ionicons name="arrow-forward" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}