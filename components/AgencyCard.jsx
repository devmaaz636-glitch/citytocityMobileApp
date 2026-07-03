import { Text, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { Typography } from "../assets/typography";

export default function AgencyCard({ agency, width = 160 }) {
  const router = useRouter();

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={{ width }}
      className="mr-4"
      onPress={() =>
        router.push({
          pathname: "/agency/[id]",
          params: { id: agency.id },
        })
      }
    >
      <Image
        source={agency.image}
        style={{ width, height: 120 }}
        className="rounded-2xl mb-2"
        resizeMode="cover"
      />
      <Text
        style={[Typography.body, { fontFamily: "Urbanist_600SemiBold", fontSize: 13 }]}
        numberOfLines={1}
      >
        {agency.name}
      </Text>
      <Text style={[Typography.label, { fontSize: 12, marginTop: 4 }]} numberOfLines={1}>
        {agency.city}
      </Text>
    </TouchableOpacity>
  );
}
