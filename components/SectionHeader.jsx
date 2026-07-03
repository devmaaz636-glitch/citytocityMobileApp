import { View, Text, TouchableOpacity } from "react-native";
import { Typography } from "../assets/typography";

export default function SectionHeader({ title, onSeeAll }) {
  return (
    <View className="flex-row items-center justify-between mb-3 px-4">
      <Text style={Typography.sectionTitle}>{title}</Text>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll} activeOpacity={0.7}>
          <Text style={Typography.seeAll}>See all</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
