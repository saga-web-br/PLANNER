import { Typography, useTheme } from "@mui/material";
import StyledPaper from "./StyledPaper";
import React from "react";

interface PageHeaderProps {
  title: string;
  style?: React.CSSProperties;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, style }) => {
  const theme = useTheme();
  return (
    <StyledPaper
      sx={{
        backgroundColor: "rgb(10, 30, 50)",

        color: "white",
        padding: { xs: theme.spacing(1), sm: theme.spacing(0.8), md: theme.spacing(1) },
        marginTop: "5px",
        width: "auto",
        display: "flex",
        
        alignItems: "center",
        flexShrink: 0,
        marginBottom: -1,
        ...style
      }}
    >
      <Typography variant="h5" component="h1" sx={{ fontWeight: 'bold', fontSize: {xs: '1.2rem', sm: '1.4rem', md: '1.6rem'} }}>
        {title}
      </Typography>
    </StyledPaper>
  );
};