import Svg, { Path } from "react-native-svg";

/**
 * Official 4-color Google "G" mark.
 */
export const GoogleLogoIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
    <Path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <Path
      fill="#34A853"
      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
    />
    <Path
      fill="#FBBC05"
      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
    />
    <Path
      fill="#EA4335"
      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </Svg>
);

/**
 * Multi-color Gmail / Email envelope mark.
 */
export const EmailLogoIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
    <Path
      fill="#4285F4"
      d="M2.5 19.5h3.5V11L1 7.25V18a1.5 1.5 0 0 0 1.5 1.5z"
    />
    <Path
      fill="#34A853"
      d="M18 19.5h3.5A1.5 1.5 0 0 0 23 18V7.25L18 11v8.5z"
    />
    <Path
      fill="#FBBC05"
      d="M18 4.5V11l5-3.75v-1A1.75 1.75 0 0 0 20.2 4.85L18 6.5V4.5z"
    />
    <Path
      fill="#EA4335"
      d="M6 11V4.5l6 4.5 6-4.5V11l-6 4.5L6 11z"
    />
    <Path
      fill="#C5221F"
      d="M1 6.25v1L6 11V4.5L3.8 4.85A1.75 1.75 0 0 0 1 6.25z"
    />
  </Svg>
);

/**
 * Official Apple silhouette mark (theme-aware color).
 */
export const AppleLogoIcon = ({ size = 22, color = "#000000" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
    <Path
      fill={color}
      d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"
    />
  </Svg>
);

/**
 * Official Facebook "f" mark.
 */
export const FacebookLogoIcon = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
    <Path
      fill="#1877F2"
      d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V6.65c0-1.05.29-1.73 1.76-1.73z"
    />
  </Svg>
);
