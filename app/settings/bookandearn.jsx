import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  StatusBar,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Modal,
  Share,
  Alert,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Contacts from "expo-contacts";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import inviteAndEarnImage from "../../assets/images/inviteandearn.png";

const GREEN = "#1CBF8E";
const GREEN_DARK = "#0FA377";
const GREEN_BG = "#E8F8F2";
const NAVY = "#0B2540";
const CARD_NAVY = "#0F3A5C";

const APP_SHARE_URL = "https://yourapp.com/refer";


function generatePromoCodeFromEmail(email) {
  const base = (email ?? "GUEST").split("@")[0].replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000); 
  return `${base.slice(0, 6)}${randomSuffix}`;
}

function buildShareMessage(promoCode) {
  return `I just earned a reward! Use my promo code ${promoCode ?? ""} and get a discount on your next trip: ${APP_SHARE_URL}`;
}

// ---------------------------------------------------------------------------
// Platform share helpers
// ---------------------------------------------------------------------------
// Each helper tries the native app via its URL scheme first, then falls back
// to a web URL (which works whether or not the app is installed, and on both
// iOS and Android). Facebook, Instagram, Snapchat and LinkedIn do not expose
// a public way for a third-party app to pre-fill a caption/post body — that
// restriction is enforced on their end, not something a deep link can get
// around — so for those we copy the message to the clipboard and open the
// app/site so the user can paste it in one tap.

async function openWithFallback(appUrl, webUrl) {
  try {
    if (appUrl) {
      const supported = await Linking.canOpenURL(appUrl);
      if (supported) {
        await Linking.openURL(appUrl);
        return true;
      }
    }
    if (webUrl) {
      await Linking.openURL(webUrl);
      return true;
    }
  } catch {
    if (webUrl) {
      try {
        await Linking.openURL(webUrl);
        return true;
      } catch {
        return false;
      }
    }
  }
  return false;
}

async function shareToFacebook(message) {
  // The sharer.php endpoint is Facebook's official share surface — it opens
  // inside the Facebook app if installed, or the browser otherwise.
  const webUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    APP_SHARE_URL
  )}&quote=${encodeURIComponent(message)}`;
  await Linking.openURL(webUrl);
}

async function shareToInstagram(message) {
  await Clipboard.setStringAsync(message);
  const canOpen = await Linking.canOpenURL("instagram://app");
  if (canOpen) {
    await Linking.openURL("instagram://app");
    Alert.alert("Message copied", "Paste it into your Instagram post, story, or DM.");
  } else {
    Alert.alert("Instagram not installed", "Install Instagram to share this way, or pick another option.");
  }
}

async function shareToTwitter(message) {
  const appUrl = `twitter://post?message=${encodeURIComponent(message)}`;
  const webUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`;
  await openWithFallback(appUrl, webUrl);
}

async function shareToSnapchat(message) {
  await Clipboard.setStringAsync(message);
  const canOpen = await Linking.canOpenURL("snapchat://");
  if (canOpen) {
    await Linking.openURL("snapchat://");
    Alert.alert("Message copied", "Paste it into your Snap.");
  } else {
    Alert.alert("Snapchat not installed", "Install Snapchat to share this way, or pick another option.");
  }
}

async function shareToLinkedIn(message) {
  await Clipboard.setStringAsync(message);
  const webUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(APP_SHARE_URL)}`;
  await Linking.openURL(webUrl);
  Alert.alert("Message copied", "Paste it into your LinkedIn post if it doesn't appear automatically.");
}

async function shareToWhatsApp(message) {
  const appUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
  const webUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  const opened = await openWithFallback(appUrl, webUrl);
  if (!opened) {
    Alert.alert("WhatsApp unavailable", "Install WhatsApp to share this way, or pick another option.");
  }
}

async function shareToGmail(message, subject) {
  const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  if (Platform.OS === "ios") {
    // The Gmail iOS app registers this compose scheme; falls back to the
    // default mail composer (which can still be Gmail) if not installed.
    const gmailAppUrl = `googlegmail:///co?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    await openWithFallback(gmailAppUrl, mailto);
  } else {
    // Android's mailto: intent lets the user pick Gmail from the chooser.
    await Linking.openURL(mailto);
  }
}

async function shareToSMS(message) {
  // iOS expects "&body=", Android expects "?body=" after the number field.
  const separator = Platform.OS === "ios" ? "&" : "?";
  const url = `sms:${separator}body=${encodeURIComponent(message)}`;
  await Linking.openURL(url);
}

function FriendRow({ item, onInvite }) {
  return (
    <View className="flex-row items-center px-5 py-2.5">
      <View
        className="w-11 h-11 rounded-full items-center justify-center overflow-hidden mr-3"
        style={{ backgroundColor: "#EEF1F4" }}
      >
        {item.avatar ? (
          <Image source={{ uri: item.avatar }} style={{ width: "100%", height: "100%" }} />
        ) : (
          <Text style={{ fontFamily: "Urbanist_700Bold", color: "#98A2B3" }}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        )}
      </View>

      <View className="flex-1">
        <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[15px] text-[#101828]" numberOfLines={1}>
          {item.name}
        </Text>
        <Text
          style={{ fontFamily: "Urbanist_500Medium" }}
          className="text-[12px] text-[#98A2B3] mt-0.5"
          numberOfLines={1}
        >
          {item.subtitle}
        </Text>
      </View>

      <TouchableOpacity
        onPress={() => onInvite(item)}
        activeOpacity={0.7}
        style={{ backgroundColor: GREEN_BG }}
        className="w-9 h-9 rounded-full items-center justify-center"
      >
        <Ionicons name="person-add-outline" size={17} color={GREEN} />
      </TouchableOpacity>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Modal #1 — "How It Works"
// onGotIt fires when the user taps the CTA. The parent decides what happens
// next (in this screen: close this modal, open the reward modal).
// ---------------------------------------------------------------------------
function HowItWorksModal({ visible, onClose, onGotIt }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <BlurView intensity={90} tint="dark" className="flex-1 items-center justify-center px-6">
          <View pointerEvents="none" className="absolute inset-0 bg-black/40" />

          <TouchableWithoutFeedback onPress={() => {}}>
            <View
              className="w-full max-w-[340px] rounded-3xl bg-white p-6"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.18,
                shadowRadius: 24,
                elevation: 14,
              }}
            >
              {/* Header */}
              <View className="mb-5 flex-row items-center justify-between">
                <Text className="text-[22px] text-[#1CBF8E]" style={{ fontFamily: "Urbanist_700Bold" }}>
                  How It Works
                </Text>

                <TouchableOpacity
                  onPress={onClose}
                  activeOpacity={0.7}
                  className="h-9 w-9 items-center justify-center rounded-full bg-gray-100"
                >
                  <Ionicons name="close" size={20} color="#101828" />
                </TouchableOpacity>
              </View>

              {/* Divider */}
              <View className="mb-5 h-[1px] bg-gray-200" />

              {/* Content */}
              <Text
                style={{ fontFamily: "Urbanist_500Medium", textAlign: "justify" }}
                className="text-[14px] leading-7 text-[#475467]"
              >
                If a customer books a ticket on behalf of another person, the
                booking will be added to their profile as a successful referral.
                Every eligible booking helps them earn rewards based on the total
                number of bookings made for others.
                {"\n\n"}
                Before reaching the required milestone, users will receive reward
                tokens that can be redeemed to book tickets on our platform.
                {"\n\n"}
                Once they achieve the defined milestone—for example, 50 successful
                bookings—they will become one of our partners and start earning
                additional benefits, including cash bonuses, reward tokens, or
                other promotional incentives for every eligible booking they make.
              </Text>

              {/* Button */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onGotIt}
                className="mt-7 h-12 items-center justify-center rounded-2xl bg-[#1CBF8E]"
              >
                <Text className="text-[16px] text-white" style={{ fontFamily: "Urbanist_700Bold" }}>
                  Got It
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </BlurView>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Modal #2 — "Reward earned"
// ---------------------------------------------------------------------------
function EarnedRewardModal({ visible, onClose, onShare, amount = 100, currency = "Pkr", friendName }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <BlurView intensity={90} tint="dark" className="flex-1 items-center justify-center px-6">
          <View pointerEvents="none" className="absolute inset-0 bg-black/40" />

          <TouchableWithoutFeedback onPress={() => {}}>
            <View
              className="w-full max-w-[340px] rounded-3xl bg-white px-6 pt-8 pb-6 items-center"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.18,
                shadowRadius: 24,
                elevation: 14,
              }}
            >
              {/* Success icon — a soft "double circle" checkmark badge */}
              <View className="items-center justify-center" style={{ width: 84, height: 84 }}>
                <View
                  className="absolute rounded-full"
                  style={{ width: 84, height: 84, backgroundColor: GREEN_DARK, opacity: 0.9 }}
                />
                <View
                  className="absolute rounded-full items-center justify-center"
                  style={{ width: 84, height: 84, backgroundColor: GREEN, top: -6, left: -6 }}
                >
                  <View
                    className="rounded-full items-center justify-center bg-white"
                    style={{ width: 56, height: 56 }}
                  >
                    <Ionicons name="checkmark" size={30} color={GREEN} />
                  </View>
                </View>
              </View>

              {/* Headline */}
              <Text
                style={{ fontFamily: "Urbanist_700Bold", textAlign: "center" }}
                className="text-[24px] text-[#0B2540] mt-6 leading-8"
              >
                Congratulations You{"\n"}Have Earned {amount} {currency}
              </Text>

              {/* Subtitle */}
              <Text
                style={{ fontFamily: "Urbanist_500Medium", textAlign: "center" }}
                className="text-[14px] text-[#98A2B3] mt-3 leading-6"
              >
                {friendName ? `${friendName} has` : "One of your friend has"} joined us with your
                referral code. Do more Invitations to earn more like this
              </Text>

              {/* CTA */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onShare}
                className="w-full h-12 items-center justify-center rounded-2xl bg-[#1CBF8E] mt-6"
              >
                <Text className="text-[16px] text-white" style={{ fontFamily: "Urbanist_700Bold" }}>
                  share and earn
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </BlurView>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Modal #3 — "Share With Friends Using"
// Grid of platform icons. Each one is wired to a real share action for that
// platform (see the helper functions above). The message is built fresh
// each time from the user's current promo code, so it's fully dynamic —
// nothing here is hardcoded per user.
// ---------------------------------------------------------------------------
function ShareOptionsModal({ visible, onClose, promoCode }) {
  const message = buildShareMessage(promoCode);

  const [busyKey, setBusyKey] = useState(null);

  const runShare = async (key, action) => {
    if (busyKey) return; // guard against double-taps while a share is opening
    setBusyKey(key);
    try {
      await action();
    } catch {
      Alert.alert("Couldn't open app", "Please try another sharing option.");
    } finally {
      setBusyKey(null);
    }
  };

  const platforms = [
    {
      key: "facebook",
      label: "Facebook",
      bg: "#1877F2",
      icon: "facebook",
      iconColor: "#FFFFFF",
      onPress: () => shareToFacebook(message),
    },
    {
      key: "instagram",
      label: "Instagram",
      bg: "#C13584",
      icon: "instagram",
      iconColor: "#FFFFFF",
      onPress: () => shareToInstagram(message),
    },
    {
      key: "twitter",
      label: "Twitter",
      bg: "#1DA1F2",
      icon: "twitter",
      iconColor: "#FFFFFF",
      onPress: () => shareToTwitter(message),
    },
    {
      key: "snapchat",
      label: "Snap chat",
      bg: "#FFFC00",
      icon: "snapchat",
      iconColor: "#FFFFFF",
      onPress: () => shareToSnapchat(message),
    },
    {
      key: "linkedin",
      label: "Linked in",
      bg: "#0A66C2",
      icon: "linkedin",
      iconColor: "#FFFFFF",
      onPress: () => shareToLinkedIn(message),
    },
    {
      key: "whatsapp",
      label: "Whatsapp",
      bg: "#25D366",
      icon: "whatsapp",
      iconColor: "#FFFFFF",
      onPress: () => shareToWhatsApp(message),
    },
    {
      key: "gmail",
      label: "Gmail",
      bg: "#FFFFFF",
      border: true,
      icon: "gmail",
      iconColor: "#EA4335",
      onPress: () => shareToGmail(message, "Check this out!"),
    },
    {
      key: "sms",
      label: "SMS",
      bg: "#2E86FF",
      icon: "message-text",
      iconColor: "#FFFFFF",
      onPress: () => shareToSMS(message),
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <BlurView intensity={90} tint="dark" className="flex-1 items-center justify-center px-6">
          <View pointerEvents="none" className="absolute inset-0 bg-black/40" />

          <TouchableWithoutFeedback onPress={() => {}}>
            <View
              className="w-full max-w-[340px] rounded-3xl bg-white px-5 pt-5 pb-6"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.18,
                shadowRadius: 24,
                elevation: 14,
              }}
            >
              {/* Header */}
              <View className="mb-5 flex-row items-center justify-between">
                <Text className="text-[18px] text-[#0B2540]" style={{ fontFamily: "Urbanist_700Bold" }}>
                  Share With Friends Using
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  activeOpacity={0.7}
                  className="h-8 w-8 items-center justify-center rounded-full"
                >
                  <Ionicons name="close" size={20} color="#101828" />
                </TouchableOpacity>
              </View>

              {/* Grid */}
              <View className="flex-row flex-wrap justify-between">
                {platforms.map((p) => (
                  <TouchableOpacity
                    key={p.key}
                    activeOpacity={0.75}
                    onPress={() => runShare(p.key, p.onPress)}
                    disabled={busyKey !== null}
                    style={{ width: "23%" }}
                    className="items-center mb-5"
                  >
                    <View
                      className="items-center justify-center rounded-full"
                      style={{
                        width: 52,
                        height: 52,
                        backgroundColor: p.bg,
                        borderWidth: p.border ? 1 : 0,
                        borderColor: "#E5E9EF",
                      }}
                    >
                      {busyKey === p.key ? (
                        <ActivityIndicator size="small" color={p.iconColor === "#FFFFFF" ? "#FFFFFF" : GREEN} />
                      ) : (
                        <MaterialCommunityIcons name={p.icon} size={26} color={p.iconColor} />
                      )}
                    </View>
                    <Text
                      style={{ fontFamily: "Urbanist_500Medium" }}
                      className="text-[11px] text-[#475467] mt-2 text-center"
                      numberOfLines={1}
                    >
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </BlurView>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

export default function BookAndEarn() {
  const router = useRouter();

  const [promoCode, setPromoCode] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  // Three independent modal flags — only one is meant to be visible at a
  // time. handleGotIt() hands off modal 1 -> modal 2, and
  // handleShareFromReward() hands off modal 2 -> modal 3.
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);

  // Load (or create once) a promo code tied to the signed-in user.
  useEffect(() => {
    (async () => {
      const existing = await AsyncStorage.getItem("referral:promoCode");
      if (existing) {
        setPromoCode(existing);
        return;
      }
      const userEmail = await AsyncStorage.getItem("userEmail");
      const code = generatePromoCodeFromEmail(userEmail);
      await AsyncStorage.setItem("referral:promoCode", code);
      setPromoCode(code);
    })();
  }, []);

  // Load real contacts from the device instead of a static friends list.
  const loadContacts = useCallback(async () => {
    setLoadingContacts(true);
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== "granted") {
        setPermissionDenied(true);
        setLoadingContacts(false);
        return;
      }

      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Emails, Contacts.Fields.Image],
      });

      const mapped = data
        .filter((c) => c.name)
        .map((c) => ({
          id: c.id,
          name: c.name,
          subtitle: c.phoneNumbers?.[0]?.number ?? c.emails?.[0]?.email ?? "No contact info",
          avatar: c.image?.uri ?? null,
        }));

      setContacts(mapped);
    } catch {
      Alert.alert("Error", "Unable to load your contacts right now");
    } finally {
      setLoadingContacts(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const filteredContacts = searchQuery.trim()
    ? contacts.filter((c) => c.name.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    : contacts;

  const handleCopyCode = async () => {
    if (!promoCode) return;
    await Clipboard.setStringAsync(promoCode);
    Alert.alert("Copied", "Promo code copied to clipboard");
  };

  const handleInvite = async (friend) => {
    try {
      await Share.share({
        message: `Hey ${friend.name}, use my promo code ${promoCode} and get a discount on your next trip!`,
      });
    } catch {
      Alert.alert("Error", "Unable to send invite right now");
    }
  };

  // Modal 1 -> Modal 2
  const handleGotIt = () => {
    setShowHowItWorks(false);
    setShowRewardModal(true);
  };

  // Modal 2 -> Modal 3
  const handleShareFromReward = () => {
    setShowRewardModal(false);
    setShowShareOptions(true);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: NAVY }}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: NAVY }}>
        <StatusBar barStyle="light-content" backgroundColor={NAVY} />

        {/* Header */}
        <View className="flex-row items-center justify-between px-4 pt-1 pb-3">
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.8}
            style={{ backgroundColor: GREEN_BG }}
            className="w-11 h-11 rounded-full items-center justify-center"
          >
            <Ionicons name="arrow-back" size={20} color={GREEN} />
          </TouchableOpacity>

          <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[18px] text-white">
            Invite &amp; Earn
          </Text>

          <TouchableOpacity
            onPress={() => setShowHowItWorks(true)}
            activeOpacity={0.8}
            className="w-11 h-11 rounded-full items-center justify-center border border-[#F5A623]"
          >
            <Ionicons name="information" size={18} color="#F5A623" />
          </TouchableOpacity>
        </View>

        {/* Hero illustration */}
        <View className="px-4 pb-5">
          <View
            className="bg-white rounded-2xl overflow-hidden items-center justify-center"
            style={{ height: 190 }}
          >
            <Image source={inviteAndEarnImage} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
          </View>
        </View>

        {/* Promo code bar */}
        <View className="px-4 pb-5">
          <View className="flex-row items-center rounded-2xl px-4 py-3" style={{ backgroundColor: CARD_NAVY }}>
            <View className="flex-1">
              <Text style={{ fontFamily: "Urbanist_500Medium" }} className="text-[11px] text-white/60">
                Your Promo Code
              </Text>
              {promoCode ? (
                <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[16px] text-white mt-0.5">
                  {promoCode}
                </Text>
              ) : (
                <ActivityIndicator size="small" color="#FFFFFF" style={{ alignSelf: "flex-start", marginTop: 4 }} />
              )}
            </View>

            <TouchableOpacity
              onPress={handleCopyCode}
              activeOpacity={0.7}
              className="w-9 h-9 rounded-full items-center justify-center mr-2"
              style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
            >
              <Ionicons name="copy-outline" size={16} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowHowItWorks(true)}
              activeOpacity={0.85}
              style={{ backgroundColor: GREEN }}
              className="px-5 py-2.5 rounded-full"
            >
              <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-white text-[13px]">
                Share
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => router.push("/settings/earnings")}
            activeOpacity={0.85}
            className="mt-3 flex-row items-center justify-center rounded-2xl py-3"
            style={{ backgroundColor: "rgba(28,191,142,0.18)", borderWidth: 1, borderColor: GREEN }}
          >
            <Ionicons name="cash-outline" size={18} color={GREEN} />
            <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 14, color: GREEN, marginLeft: 8 }}>
              View Earnings
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Invite a friend sheet */}
      <View className="flex-1 bg-white rounded-t-[28px] pt-5">
        <View className="flex-row items-center justify-between px-5 mb-2">
          <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[18px] text-[#101828]">
            Invite a friend
          </Text>
          <TouchableOpacity
            onPress={() => setShowSearch((prev) => !prev)}
            activeOpacity={0.7}
            className="w-9 h-9 items-center justify-center"
          >
            <Ionicons name={showSearch ? "close" : "search"} size={20} color="#101828" />
          </TouchableOpacity>
        </View>

        {showSearch && (
          <View className="px-5 mb-2">
            <View className="flex-row items-center bg-[#F2F4F7] rounded-xl px-3 py-2.5">
              <Ionicons name="search" size={16} color="#98A2B3" />
              <Text style={{ fontFamily: "Urbanist_500Medium" }} className="text-[13px] text-[#98A2B3] ml-2 flex-1">
                {searchQuery || "Search contacts"}
              </Text>
            </View>
          </View>
        )}

        {loadingContacts ? (
          <View className="items-center py-16">
            <ActivityIndicator size="large" color={GREEN} />
            <Text style={{ fontFamily: "Urbanist_500Medium" }} className="text-[#98A2B3] mt-3">
              Loading your contacts...
            </Text>
          </View>
        ) : permissionDenied ? (
          <View className="items-center py-16 px-8">
            <Ionicons name="lock-closed-outline" size={44} color="#98A2B3" />
            <Text style={{ fontFamily: "Urbanist_600SemiBold" }} className="text-[#101828] mt-3 text-center">
              Contacts permission needed
            </Text>
            <Text style={{ fontFamily: "Urbanist_500Medium" }} className="text-[#98A2B3] mt-1 text-center text-[13px]">
              Allow access to your contacts to invite friends directly.
            </Text>
            <TouchableOpacity
              onPress={loadContacts}
              activeOpacity={0.85}
              style={{ backgroundColor: GREEN }}
              className="rounded-xl px-5 py-2.5 mt-4"
            >
              <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-white text-[13px]">
                Try Again
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredContacts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <FriendRow item={item} onInvite={handleInvite} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
            ListEmptyComponent={
              <View className="items-center py-16 px-8">
                <Ionicons name="people-outline" size={44} color="#98A2B3" />
                <Text style={{ fontFamily: "Urbanist_500Medium" }} className="text-[#98A2B3] mt-3 text-center">
                  No contacts found
                </Text>
              </View>
            }
          />
        )}
      </View>

      {/* Modal 1: How It Works — "Got It" hands off to modal 2 */}
      <HowItWorksModal
        visible={showHowItWorks}
        onClose={() => setShowHowItWorks(false)}
        onGotIt={handleGotIt}
      />

      {/* Modal 2: Reward earned — "share and earn" hands off to modal 3 */}
      <EarnedRewardModal
        visible={showRewardModal}
        onClose={() => setShowRewardModal(false)}
        onShare={handleShareFromReward}
        amount={100}
        currency="Pkr"
      />

      {/* Modal 3: Share With Friends Using — real per-platform sharing */}
      <ShareOptionsModal
        visible={showShareOptions}
        onClose={() => setShowShareOptions(false)}
        promoCode={promoCode}
      />
    </View>
  );
}