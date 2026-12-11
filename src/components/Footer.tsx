import { Flex, Text } from "@chakra-ui/react";
import React from "react";
import { useBGColor } from "src/theme/hooks";

export const Footer = () => {
  const bg = useBGColor();
  return (
    <Flex as="footer" py="20px" justifyContent="center" bg={bg}>
      <Text textAlign="center">
        Maintained by Mirby - Please contact if something breaks
      </Text>
    </Flex>
  );
};
