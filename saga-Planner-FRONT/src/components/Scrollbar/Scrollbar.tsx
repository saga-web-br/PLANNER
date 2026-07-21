import React from 'react';
import { styled } from '@mui/material/styles';

const ScrollWrapper = styled('div')({
    overflowX: 'auto',
    overflowY: 'hidden',
    maxWidth: '100%',
    width: '100%',
  });  

const ScrollBar: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <ScrollWrapper>{children}</ScrollWrapper>;
};

export default ScrollBar;

