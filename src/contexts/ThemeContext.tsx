import {
  createContext,
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useState,
} from "react";
import { getFallbackImage } from "utils/eventImages";

export const ThemeContext = createContext<{
  bgImage?: string;
  setBgImage?: Dispatch<SetStateAction<string>>;
}>({});

export const ThemeProvider = ({
  defaultImage,
  children,
}: {
  defaultImage?: string;
  children: React.ReactNode;
}) => {
  const [bgImage, _setBgImage] = useState<string>();

  const setBgImage = useCallback(
    (args:string) => {
      if (defaultImage) return;
      _setBgImage(args);
    },
    [defaultImage]
  );

  useEffect(() => {
    if (defaultImage) {
      _setBgImage(defaultImage);
    }
  }, [defaultImage]);

  useEffect(() => {
    const fallback = bgImage && getFallbackImage(bgImage);
    if (!fallback) return;
    const probe = new Image();
    probe.onerror = () => _setBgImage(fallback);
    probe.src = bgImage;
    return () => {
      probe.onerror = null;
    };
  }, [bgImage]);

  return (
    <ThemeContext.Provider value={{ bgImage, setBgImage }}>
      {children}
    </ThemeContext.Provider>
  );
};
