import { Paper, styled } from '@mui/material';

const StyledPaper = styled(Paper)(({ theme }) => ({
   padding: theme.spacing(3),
   borderRadius: '7px',
   boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
   margin: '20px',
}));

export default StyledPaper;