import { TableCell, Box } from "@mui/material";

interface OrdenadorTabelaProps<T> {
  coluna: keyof T;
  texto: string;
  colunaOrdenada: keyof T | null;
  ordemAscendente: boolean;
  aoOrdenar: (coluna: keyof T) => void;
}

const OrdenadorTabela = <T,>({
  coluna,
  texto,
  colunaOrdenada,
  ordemAscendente,
  aoOrdenar,
}: OrdenadorTabelaProps<T>) => {
  const isOrdenada = colunaOrdenada === coluna;

  return (
    <TableCell
      onClick={() => aoOrdenar(coluna)}
      sx={{
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: 160,
        paddingRight: '8px',
        fontWeight: 'bold',
      }}
    >
      <Box display="flex" alignItems="center">
        {texto}
        {isOrdenada && (
          <Box ml={0.5}>
            {ordemAscendente ? '▲' : '▼'}
          </Box>
        )}
      </Box>
    </TableCell>
  );
};

export default OrdenadorTabela;
