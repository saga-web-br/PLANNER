
import React from 'react';
import { Button } from '@mui/material';

const gerarRelatorio = () => {
  alert("oi")
}


const MakeRelatorio: React.FC = () => {
  return <Button onClick={gerarRelatorio}>teste</Button>
}

export default MakeRelatorio;

/*
interface IDadosRelatorio {
  idcCrg?: number;
  nomSte?: string;
  rota?: string;
  codPlaVec?: string;
  idcLot?: number;
  datGerLot?: Date;
  datCri?: Date;
  datFch?: Date;
  nomUsr?: string;
  nomUsrFch?: string;
  box?: string;
  codPss_Cli?: number;
  codPss_Trp?: number;
  codPss_Prp?: number;
  codPss_Trr?: number;
  endereco?: string;
  cep?: string;
  nota_fiscal?: string;
  seq_carr?: number;
  nroOrd?: string;
  ord_NroExt?: number;
  codMer?: number;
  desMer?: string;
  qtdMer?: number;
  valEmbSku?: number;
  nomAbrSku?: string;
  qtdEsqPri?: number;
  qtdEsqSec?: number;
  vlrPes?: number;
  vlrVol?: number;
  codUma?: string;
  codBrr?: string;
  codIdt?: string;
  txtObs?: string;
  totVlrPes?: number;
  totVlrVol?: number;
  desc_NroOrd?: string;
  valPesBrtUma?: number;
  valVolUma?: number;
}

interface IRelatorioProps {
  dadosRelatorio: IDadosRelatorio[];
  tipoRelatorio: string;
}

const Relatorio: React.FC<IRelatorioProps> = ({
  dadosRelatorio,
  tipoRelatorio,
}) => {
  const formatarData = data => {
    if (!data) return '';
    return new Date(data).toLocaleDateString('pt-BR'); // Formato: dd/mm/yyyy
  };
  const gerarPDF = (): void => {
    const siteLogado = user.site.nome;
    const doc = new jsPDF('l', 'mm', 'a4');
    // Título do relatório
    doc.setFontSize(20);
    if (tipoRelatorio === 'analitico') {
      doc.text('Romaneio de Carga Analítico', 100, 20);
    } else {
      doc.text('Romaneio de Carga Sintetíco', 100, 20);
    }
    doc.addImage(myImage, 'PNG', 15, 5, 60, 15);

    // Agrupar as mercadorias por codUma
    const groupedByCodUma = dadosRelatorio.reduce((acc, item) => {
      const codUma = item.codUma ?? 'Sem Cód. UMA';
      if (!acc[codUma]) {
        acc[codUma] = [];
      }
      acc[codUma].push(item);
      return acc;
    }, {} as Record<string, IDadosRelatorio[]>);
    // Cabeçalhos das colunas
    doc.setFontSize(10);

    const yCabecalho = 30;

    // Cabeçalho de dados gerais (título do relatório)
    doc.setFontSize(14);
    doc.text('Site:', 230, 10);
    doc.text('Rota:', 230, 20);
    doc.text('N° Carga:', 20, yCabecalho);
    doc.text('Data Criação:', 20, yCabecalho + 10);
    doc.text('Data Fechamento:', 20, yCabecalho + 20);
    doc.text('Criado por:', 110, yCabecalho + 10);
    doc.text('Fechado por:', 110, yCabecalho + 20);
    doc.text('Placa do Veículo', 240, yCabecalho + 10);

    if (tipoRelatorio === 'analitico') {
      doc.setFontSize(10);
      doc.line(10, 110, 305, 110);

      doc.text('N° Ordem:', 20, 70);
      doc.text('Cliente:', 20, 80);
      doc.text('Transportador:', 20, 90);
      doc.text('Obs. Postal:', 20, 100);
      doc.text('Endereço:', 110, 70);
      doc.text('Proprietário:', 110, 80);
      doc.text('Nota Fiscal:', 110, 90);
      doc.text('Seq. Carga:', 110, 100);
      doc.text('TRR:', 200, 80);
      doc.text('Peso Total:', 200, 90);
      doc.text('Volume Total:', 200, 100);

      let y = 80;

      dadosRelatorio.forEach(item => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);
        doc.text((item.idcCrg ?? '').toString(), 65, 30);
        doc.text(formatarData(item.datCri), 65, 40);
        doc.text(formatarData(item.datFch), 65, 50);
        doc.text((item.nomUsr ?? '').toString(), 150, 40);
        doc.text((item.nomUsrFch ?? '').toString(), 150, 50);

        doc.setFontSize(10);
        doc.text(siteLogado, 250, 10);
        doc.text(item.rota ?? '', 250, 20);
        doc.text((item.desc_NroOrd ?? 0).toString(), 45, 70);
        doc.text((item.codPss_Cli ?? '').toString(), 45, 80);
        doc.text((item.codPss_Trp ?? '').toString(), 45, 90);
        doc.text((item.txtObs ?? '').toString(), 45, 100);
        doc.text((item.endereco ?? '').toString(), 135, 70);
        doc.text((item.codPss_Prp ?? '').toString(), 135, 80);
        doc.text((item.nota_fiscal ?? '').toString(), 135, 90);
        doc.text((item.seq_carr ?? 0).toString(), 135, 100);
        doc.text((item.totVlrPes ?? 'N/A').toString(), 225, 90);
        doc.text((item.totVlrVol ?? 'N/A').toString(), 225, 100);
      });
      // Aumentar o valor de y para não sobrepor com o cabeçalho
      y += 40;
      let numeroPagina = 1;
      doc.text(`Página ${numeroPagina}`, 270, 200);
      const adicionarPaginaSeNecessario = () => {
        if (y > 200) {
          doc.addPage();
          numeroPagina += 1;
          doc.text(`Página ${numeroPagina}`, 270, 200); // Posição no canto inferior direito
          y = 30;
        }
      };

      // Gerar as linhas para cada grupo de codUma
      Object.keys(groupedByCodUma).forEach(codUma => {
        // Adicionar título do codUma
        doc.setFontSize(12);
        doc.text(`Cód. UMA: ${codUma}`, 20, y);
        const lote = groupedByCodUma[codUma][0]?.idcLot ?? 'Sem Lote';
        doc.text(`Lote: ${lote}`, 110, y);
        const pesoUMA = groupedByCodUma[codUma][0]?.valPesBrtUma ?? '';
        doc.text(`Peso UMA: ${pesoUMA}`, 150, y);
        const volumeUMA = groupedByCodUma[codUma][0]?.valVolUma ?? '';
        doc.text(`Volume UMA: ${volumeUMA}`, 200, y);

        doc.text('Código', 20, y + 10);
        doc.text('Mercadoria', 50, y + 10);
        doc.text('Qtde', 120, y + 10);
        doc.text('Peso', 160, y + 10);
        doc.text('Volume', 190, y + 10);
        doc.text('Cód. Brr', 220, y + 10);
        y += 20; // Espaço após o título do codUma

        // Gerar as mercadorias desse codUma
        const mercadorias = groupedByCodUma[codUma];
        mercadorias.forEach(item => {
          adicionarPaginaSeNecessario(); // Verificar se é necessário adicionar uma nova página
          doc.setFontSize(11);
          doc.text((item.codMer ?? 0).toString(), 20, y);

          doc.text((item.desMer ?? '').toString(), 50, y);
          doc.text((item.qtdMer ?? 0).toString(), 120, y);
          doc.text(`(${item.qtdMer ?? 0} x ${item.valEmbSku ?? 0})`, 130, y);
          doc.text((item.vlrPes ?? 0).toString(), 160, y);
          doc.text((item.vlrVol ?? 0).toString(), 190, y);
          doc.text((item.codBrr ?? 'N/A').toString(), 220, y);
          doc.setFontSize(9);
          doc.text(`Cod. IDT: ${item.codIdt ?? ''}`, 20, y + 5);
          y += 14; // Aumenta a linha para o próximo item
        });

        y += 3; // Espaço após a linha
        doc.line(20, y, 285, y);
        // Adicionar espaçamento após cada grupo de mercadorias
        y += 10;

        // Salvar o PDF
      });
      doc.save('Romaneio_Carga_Analitico.pdf');
    } else {
      let y = 80;
      let numeroPagina = 1;
      doc.text(`Página ${numeroPagina}`, 270, 200);
      const adicionarPaginaSeNecessario = () => {
        if (y > 200) {
          doc.addPage();
          numeroPagina += 1;
          doc.text(`Página ${numeroPagina}`, 270, 200); // Posição no canto inferior direito
          y = 30;
        }
      };
      const codigosExibidos = new Set(); // Armazena os códigos já exibidos
      let totalQuantidade = 0;
      let somaPeso = 0;
      let somaVolume = 0;
      doc.text('Cliente', 20, y - 10);
      doc.text('Produto', 60, y - 10);
      doc.text('Lote', 100, y - 10);
      doc.text('Nota Fiscal', 130, y - 10);
      doc.text('Total Peso', 170, y - 10);
      doc.text('Total Volume', 200, y - 10);
      doc.text('Qtde Volume', 250, y - 10);
      dadosRelatorio.forEach(item => {
        if (!codigosExibidos.has(item.nroOrd)) {
          // Verifica se o código já foi exibido
          adicionarPaginaSeNecessario(); // Verificar se é necessário adicionar uma nova página
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(12);
          doc.text((item.idcCrg ?? '').toString(), 65, 30);
          doc.text(formatarData(item.datCri), 65, 40);
          doc.text(formatarData(item.datFch), 65, 50);
          doc.text((item.nomUsr ?? '').toString(), 150, 40);
          doc.text((item.nomUsrFch ?? '').toString(), 150, 50);
          doc.text(siteLogado, 250, 10);
          doc.text(item.rota ?? '', 250, 20);
          doc.setFontSize(11);
          doc.text((item.codPss_Cli ?? 0).toString(), 20, y);
          doc.text((item.nroOrd ?? 0).toString(), 60, y);
          doc.text((item.idcLot ?? '').toString(), 100, y);
          doc.text((item.nota_fiscal ?? '').toString(), 130, y);
          doc.text((item.totVlrPes ?? '').toString(), 170, y);
          doc.text((item.totVlrVol ?? '').toString(), 200, y);
          doc.text(`${Object.keys(groupedByCodUma).length}`, 250, y);
          totalQuantidade++;
          somaPeso += item.totVlrPes ?? 0;
          somaVolume += item.totVlrVol ?? 0;
          codigosExibidos.add(item.nroOrd); // Adiciona o código ao conjunto
          y += 14; // Aumenta a linha para o próximo item
        }
      });
      doc.line(20, y, 285, y);
      y += 10;
      // Exibir total de quantidade abaixo da linha
      doc.setFontSize(12);
      doc.text(`Total geral:`, 20, y);
      doc.text(`${totalQuantidade}`, 60, y);
      doc.text(`${somaPeso}`, 170, y);
      doc.text(`${somaVolume}`, 200, y);
      doc.text(`${Object.keys(groupedByCodUma).length}`, 250, y);
      // Salvar o PDF
      doc.save('Romaneio_Carga_Sintetíco.pdf');
    }
  };

  return (
    <Button
      text="Gerar PDF"
      type="primary"
      classes="w-auto m-r-5"
      visible
      eventOnClickButton={() => {
        gerarPDF();
      }}
    />
  );
};*/