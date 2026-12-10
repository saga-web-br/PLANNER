# Cubagem (código incorporado do Sharp3DBinPacking)

Origem: https://github.com/303248153/Sharp3DBinPacking (commit `7b60136`), licença MIT.
O arquivo `LICENSE.txt` fica em inglês, sem alterações, como a licença exige.

## Alterações em relação ao original

- Nomes, comentários e mensagens traduzidos para português.
- O giro vertical saiu dos parâmetros do compartimento e foi para cada caixa (`Cuboide.PodeTombar`).
- Ficaram de fora `BinPacker`, `IBinPacker`, `BinPackResult` e `BinPackerVerifyOption`. A orquestração
  (vários caminhões diferentes, caixas que não cabem, gravidade) está em `Application/Services/CargaService.cs`.

## Nomes originais

| Original | Aqui |
|---|---|
| `Cuboid` | `Cuboide` |
| `BinPackParameter` | `ParametrosCompartimento` |
| `IBinPackAlgorithm` | `IAlgoritmoCubagem` |
| `BinPackGuillotineAlgorithm` | `AlgoritmoGuilhotina` |
| `BinPackShelfAlgorithm` | `AlgoritmoPrateleira` |
| `Guillotine2D` | `Guilhotina2D` |
| `Shelf` | `Prateleira` |
| `Rectangle` | `Retangulo` |
| `*Heuristic` | `Criterio*` (todos em `Criterios.cs`) |
