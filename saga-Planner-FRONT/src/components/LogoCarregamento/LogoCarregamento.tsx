import Box from "@mui/material/Box"
import { girar } from "../../services/globals";
import logo from "../../assets/images/logo.png";

export const LogoCarregamento = () => {
  return (
    <>
        <Box
          position="fixed"
          top={0}
          left={0}
          width="100vw"
          height="100vh"
          zIndex={9999}
          display="flex"
          justifyContent="center"
          alignItems="center"
        >
          <Box
            component="img"
            src={logo}
            alt="Carregando..."
            sx={{
              width: 100,
              height: 100,
              animation: `${girar} 2s linear infinite`,
            }}
          />
        </Box>
      </>
  )
}
