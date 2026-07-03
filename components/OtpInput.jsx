import { useRef, useEffect } from "react";
import { View, TextInput, Platform, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const parseOtpDigits = (text, length) =>
  text.replace(/\D/g, "").slice(0, length).split("");

export default function OtpInput({
  length = 4,
  value,
  onChange,
  onComplete,
  boxSize,
  boxStyle,
  autoFillCode,
}) {
  const inputRefs = useRef([]);
  const autofillRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const onCompleteRef = useRef(onComplete);
  const resolvedBoxSize = boxSize ?? (width - 48 - 36) / length;

  useEffect(() => {
    onChangeRef.current = onChange;
    onCompleteRef.current = onComplete;
  }, [onChange, onComplete]);

  useEffect(() => {
    if (autoFillCode && autoFillCode.length === length) {
      onChangeRef.current(autoFillCode.split(""));
      onCompleteRef.current?.(autoFillCode);
    }
  }, [autoFillCode, length]);

  const applyOtp = (digits) => {
    const filled = Array.from({ length }, (_, i) => digits[i] || "");
    onChange(filled);

    if (digits.length === length) {
      onCompleteRef.current?.(digits.join(""));
      inputRefs.current[length - 1]?.blur();
    } else if (digits.length > 0) {
      inputRefs.current[Math.min(digits.length, length - 1)]?.focus();
    }
  };

  const handleChange = (text, index) => {
    const digits = parseOtpDigits(text, length);

    if (digits.length > 1) {
      applyOtp(digits);
      return;
    }

    const newOtp = [...value];
    newOtp[index] = digits[0] || "";
    onChange(newOtp);

    if (digits[0] && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    const joined = newOtp.join("");
    if (joined.length === length && !newOtp.includes("")) {
      onCompleteRef.current?.(joined);
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const defaultBoxStyle = {
    width: resolvedBoxSize,
    height: resolvedBoxSize,
    borderWidth: 1,
    borderColor: "#E4E7EC",
    borderRadius: 16,
    fontFamily: "Urbanist_600SemiBold",
    fontSize: 24,
    color: "#344054",
    textAlign: "center",
    backgroundColor: "#FFFFFF",
    shadowColor: "#101828",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  };

  return (
    <View>
      {/* Hidden input: iOS/Android read SMS OTP and autofill here */}
      <TextInput
        ref={autofillRef}
        value=""
        onChangeText={(text) => {
          const digits = parseOtpDigits(text, length);
          if (digits.length > 0) applyOtp(digits);
        }}
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
        keyboardType="number-pad"
        importantForAutofill="yes"
        autoFocus={false}
        caretHidden
        style={{
          position: "absolute",
          opacity: 0.01,
          width: 1,
          height: 1,
        }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />

      <View className="flex-row justify-between">
        {value.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            style={[defaultBoxStyle, boxStyle]}
            keyboardType="number-pad"
            maxLength={length}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            selectTextOnFocus
            textContentType={index === 0 ? "oneTimeCode" : "none"}
            autoComplete={index === 0 && Platform.OS === "android" ? "sms-otp" : "off"}
          />
        ))}
      </View>
    </View>
  );
}
