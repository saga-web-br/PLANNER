using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Local;
using SagaPlanner_API.Domain.Entities;

namespace SagaPlanner_API.Infrastructure.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Motorista> Motoristas { get; set; } = null!;
        public DbSet<Veiculo> Veiculos { get; set; } = null!;
        public DbSet<SituacaoVeiculo> SituacoesVeiculo { get; set; } = null!;
        public DbSet<TipoVeiculo> TiposVeiculo { get; set; } = null!;
        public DbSet<ModeloVeiculo> ModelosVeiculo { get; set; } = null!;
        public DbSet<Ordem> Ordens { get; set; } = null!;
        public DbSet<Agendamento> Agendamentos { get; set; } = null!;
        public DbSet<Transportadora> Transportadoras { get; set; } = null!;
        public DbSet<Usuario> Usuarios { get; set; } = null!;
        public DbSet<TipoUsuario> TiposUsuario { get; set; } = null!;
        public DbSet<SituacaoUsuario> SituacoesUsuario { get; set; } = null!;
        public DbSet<Site> Sites { get; set; } = null!;
        public DbSet<Empresa> Empresas { get; set; } = null!;
        public DbSet<Local> Locais { get; set; } = null!;
        public DbSet<TipoLocal> TiposLocais { get; set; } = null!;
        public DbSet<Rota> Rotas { get; set; } = null!;
        public DbSet<AssociarRota> FaixasCep { get; set; } = null!;
        public DbSet<MovimentacaoLocal> MovimentacoesLocais { get; set; } = null!;
        public DbSet<FluxoOperacao> FluxoOperacaos { get; set; } = null!;
        public DbSet<ServicosFluxoOperacao> ServicosFluxoOperacaos { get; set; } = null!;
        public DbSet<RelacaoUsuarioSite> RelacaoUsuarioSite { get; set; } = null!;
        public DbSet<Checklist> Checklists { get; set; }
        public DbSet<GrupoChecklist> GruposChecklist { get; set; }
        public DbSet<PerguntaChecklist> PerguntasChecklist { get; set; }
        public DbSet<RespostaCatalogoChecklist> RespostasCatalogoChecklist { get; set; }
        public DbSet<RelacaoPerguntaRespostaChecklist> RelacoesPerguntaRespostaChecklist { get; set; }
        public DbSet<MovimentacaoCabecalhoCheckList> MovimentacoesCabecalhoCheckList { get; set; }
        public DbSet<RelacaoMovimentacaoRespostaChecklist> RelacoesMovimentacaoRespostaChecklist { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Motorista>(entity =>
            {
                entity.ToTable("SAG_CADMOT");
                entity.HasKey(e => e.IdcMotorista);
            });

            modelBuilder.Entity<Veiculo>(entity =>
            {
                entity.ToTable("SAG_CADVEC");
                entity.HasKey(v => v.IdcVeiculo);

                entity.HasOne(veiculo => veiculo.TipoVeiculo)
                      .WithMany()
                      .HasForeignKey(veiculo => veiculo.IdcTipoVeiculo)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(veiculo => veiculo.ModeloVeiculo)
                      .WithMany()
                      .HasForeignKey(veiculo => veiculo.IdcModeloVeiculo)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<SituacaoVeiculo>(entity =>
            {
                entity.ToTable("SAG_CADSITVEC");
                entity.HasKey(e => e.IdcSituacaoVeiculo);
            });

            modelBuilder.Entity<TipoVeiculo>(entity =>
            {
                entity.ToTable("SAG_CADTIPVEC");
                entity.HasKey(e => e.IdcTipoVeiculo);
            });

            modelBuilder.Entity<ModeloVeiculo>(entity =>
            {
                entity.ToTable("SAG_CADMDLVEC");
                entity.HasKey(e => e.IdcModeloVeiculo);
            });

            modelBuilder.Entity<Transportadora>(entity =>
            {
                entity.ToTable("SAG_CADPSS");
                entity.HasKey(e => e.IdcTransportadora);
            });

            modelBuilder.Entity<Agendamento>(entity =>
            {
                entity.ToTable("AGD_MOVAGDCRG");
                entity.HasKey(a => a.IdcAgendamento);

                entity.HasOne(a => a.Motorista).WithMany().HasForeignKey(a => a.IdcMotorista);
                entity.HasOne(a => a.Veiculo).WithMany().HasForeignKey(a => a.IdcVeiculo);
                entity.HasOne(a => a.Local).WithMany().HasForeignKey(a => a.IdcLocal);
                entity.HasOne(a => a.Rota).WithMany().HasForeignKey(a => a.IdcRota);
                entity.HasOne(a => a.FluxoOperacao).WithMany().HasForeignKey(a => a.IdcFluxoOperacao);
                entity.HasMany(a => a.Ordens).WithOne(o => o.Agendamento).HasForeignKey(o => o.IdcAgendamento);
            });

            modelBuilder.Entity<Ordem>(entity =>
            {
                entity.ToTable("SAG_MOVORDCRG");
                entity.HasKey(o => o.IdcOrdem);

                entity.HasOne(o => o.Agendamento).WithMany(a => a.Ordens).HasForeignKey(o => o.IdcAgendamento);
                entity.HasOne(o => o.Transportadora).WithMany().HasForeignKey(o => o.IdcTransportadora);
                entity.HasOne(o => o.Local).WithMany().HasForeignKey(o => o.IdcLocalPrevisto);
                entity.HasOne(o => o.Rota).WithMany().HasForeignKey(o => o.IdcRota);
            });

            modelBuilder.Entity<Usuario>(entity =>
            {
                entity.ToTable("SAG_CADUSR");
                entity.HasKey(e => e.IdcUsuario);
            });

            modelBuilder.Entity<TipoUsuario>(entity =>
            {
                entity.ToTable("SAG_CADTIPUSR");
                entity.HasKey(e => e.IdcTipoUsuario);
            });

            modelBuilder.Entity<SituacaoUsuario>(entity =>
            {
                entity.ToTable("SAG_CADSITUSR");
                entity.HasKey(e => e.IdcSituacaoUsuario);
            });

            modelBuilder.Entity<Site>(entity =>
            {
                entity.ToTable("WMS_CADSTE");
                entity.HasKey(e => e.IdcSite);
            });

            modelBuilder.Entity<Empresa>(entity =>
            {
                entity.ToTable("SAG_CADEMP");
                entity.HasKey(e => e.IdcEmpresa);
            });

            modelBuilder.Entity<Local>(entity =>
            {
                entity.ToTable("WMS_CADLOC");
                entity.HasKey(e => e.IdcLocal);

                entity.HasOne(l => l.TipoLocal)
                      .WithMany()
                      .HasForeignKey(l => l.IdcTipoLocal);
            });

            modelBuilder.Entity<TipoLocal>(entity =>
            {
                entity.ToTable("WMS_CADTIPLOC");
                entity.HasKey(e => e.IdcTipoLocal);

                entity.Property(e => e.IdcTipoOperacao)
                      .HasConversion<int>();
            });

            modelBuilder.Entity<Rota>(entity =>
            {
                entity.ToTable("SAG_CADRTA");
                entity.HasKey(r => r.IdcRota);
            });

            modelBuilder.Entity<AssociarRota>(entity =>
            {
                entity.ToTable("SAG_RELRTAFXACEP");
                entity.HasKey(ar => ar.IdcRotaCep);

                entity.HasOne(ar => ar.Rota)
                      .WithMany(r => r.FaixasCep)
                      .HasForeignKey(ar => ar.IdcRota)
                      .HasPrincipalKey(r => r.IdcRota);
            });

            modelBuilder.Entity<MovimentacaoLocal>(entity =>
            {
                entity.ToTable("SAG_MOVLOCATV");
                entity.HasKey(m => m.IdcLocAtv);

                entity.HasOne(m => m.Agendamento)
                      .WithMany(a => a.Movimentacoes)
                      .HasForeignKey(m => m.IdcMovAgd)
                      .HasPrincipalKey(a => a.IdcAgendamento);

                entity.HasOne(m => m.Local)
                      .WithMany()
                      .HasForeignKey(m => m.IdcLocal);
            });

            modelBuilder.Entity<TipoLocalDisponiveis>().HasNoKey();

            modelBuilder.Entity<RelacaoUsuarioSite>(entity =>
            {
                entity.ToTable("SAG_RELUSRSTE");

                entity.HasKey(e => new { e.IdcUsuario, e.IdcSite });

                entity.HasOne(a => a.Usuario)
                      .WithMany(u => u.RelacoesSite)
                      .HasForeignKey(rus => rus.IdcUsuario);

                entity.HasOne(a => a.Site)
                      .WithMany(s => s.RelacoesUsuario)
                      .HasForeignKey(w => w.IdcSite);
            });
            modelBuilder.Entity<FluxoOperacao>(entity =>
            {
                entity.ToTable("SAG_CADFLXOPE");

                entity.HasKey(e => e.IdcFluxoOperacao);

                entity.HasMany(f => f.Servicos)
                      .WithOne(s => s.FluxoOperacao)
                      .HasForeignKey(s => s.IdcFluxoOperacao);
            });
            modelBuilder.Entity<ServicosFluxoOperacao>(entity =>
            {
                entity.ToTable("SAG_RELFLXOPETIPLOC");

                entity.HasKey(e => e.IdcFluxoOperacaoServico);

                entity.HasOne(s => s.TipoLocal)
                      .WithMany()
                      .HasForeignKey(s => s.IdcTipoLocal);
                entity.Property(e => e.IdcChecklist).HasColumnName("IDCCHKLST");
            });
            modelBuilder.Entity<Checklist>(entity =>
            {
                entity.ToTable("SAG_CADCHKLST", "SAGAYARDDEV");
                entity.HasKey(e => e.IdcChkLst);
                entity.Property(e => e.IdcChkLst)
                      .HasColumnName("IDCCHKLST")
                      .UseIdentityColumn();
                entity.Property(e => e.IdcEmpresa).HasColumnName("IDCEMP");
                entity.Property(e => e.NomChkLst).HasColumnName("NOMCHKLST");
                entity.Property(e => e.DataCriacao).HasColumnName("DATCRI");
                entity.Property(e => e.IdcUsuarioCriacao).HasColumnName("IDCUSRCRI");
                entity.Property(e => e.BolRespostaObrigatoria).HasColumnName("BOLRSPOBR");
                entity.Property(e => e.MaxPontos).HasColumnName("MAXPONTOS");
            });
            modelBuilder.Entity<GrupoChecklist>(entity =>
            {
                entity.ToTable("SAG_CADGRPCHKLST", "SAGAYARDDEV");
                entity.HasKey(e => e.IdcGrpChkLst);

                entity.Property(e => e.IdcGrpChkLst).HasColumnName("IDCGRPCHKLST");
                entity.Property(e => e.IdcChkLst).HasColumnName("IDCCHKLST");
                entity.Property(e => e.NumeroItemGrupo).HasColumnName("NROITMGRP");
                entity.Property(e => e.NomeGrupoChecklist).HasColumnName("NOMGRPCHKLST");
                entity.Property(e => e.ValorPesoGrupo).HasColumnName("VALPESOGRP");
            });
            modelBuilder.Entity<PerguntaChecklist>(entity =>
            {
                entity.ToTable("SAG_CADPERCHKLST", "SAGAYARDDEV");
                entity.HasKey(e => e.IdcPerChkLst);

                entity.Property(e => e.IdcPerChkLst).HasColumnName("IDCPERCHKLST");
                entity.Property(e => e.IdcGrpChkLst).HasColumnName("IDCGRPCHKLST");
                entity.Property(e => e.NumeroItemChecklist).HasColumnName("NROITMCHKLST");
                entity.Property(e => e.TextoPerguntaChecklist).HasColumnName("TXTPERCHKLST");
                entity.Property(e => e.PerguntaObrigatoria).HasColumnName("BOLPEROBR");
            });
            modelBuilder.Entity<RespostaCatalogoChecklist>(entity =>
            {
                entity.ToTable("SAG_CADRSPCHKLST", "SAGAYARDDEV");
                entity.HasKey(e => e.IdcRspChkLst);

                entity.Property(e => e.IdcRspChkLst)
                      .HasColumnName("IDCRSPCHKLST")
                      .UseIdentityColumn();
                entity.Property(e => e.TextoRespostaChecklist)
                      .HasColumnName("TXTRSPCHKLST");
            });
            modelBuilder.Entity<RelacaoPerguntaRespostaChecklist>(entity =>
            {
                entity.ToTable("SAG_RELPERRSPCHKLST", "SAGAYARDDEV");
                entity.HasKey(e => e.IdcRelPerRspChkLst);
                entity.Property(e => e.IdcRelPerRspChkLst)
                      .HasColumnName("IDCRELPERRSP");
                entity.Property(e => e.IdcPerChkLst).HasColumnName("IDCPERCHKLST");
                entity.Property(e => e.IdcRspChkLst).HasColumnName("IDCRSPCHKLST");
                entity.Property(e => e.NumeroSequenciaResposta).HasColumnName("NROSEQRSP");
                entity.Property(e => e.RespostaDefault).HasColumnName("BOLRSPDFT");
                entity.Property(e => e.ValorPontos).HasColumnName("VLRPONTOS");
            });
            modelBuilder.Entity<MovimentacaoCabecalhoCheckList>(entity =>
            {
                entity.ToTable("SAG_MOVCHKLST", "SAGAYARDDEV");
                entity.HasKey(e => e.IdcCabecalhoCheckList);
                entity.Property(e => e.IdcCabecalhoCheckList).HasColumnName("IDCMOVCHKLST");
                entity.Property(e => e.IdcChecklist).HasColumnName("IDCCHKLST");
                entity.Property(e => e.IdcSituacaoCheckList).HasColumnName("IDCSITCHK");
                entity.Property(e => e.IdcLocalAtividade).HasColumnName("IDCLOCATV");
                entity.Property(e => e.IdcUsuario).HasColumnName("IDCUSR");
                entity.Property(e => e.DataLancamento).HasColumnName("DATLAN");
                entity.Property(e => e.TextoObservacao).HasColumnName("TXTOBS");
                entity.Property(e => e.NumeroPeso).HasColumnName("NUMPESO");
            });

            modelBuilder.Entity<RelacaoMovimentacaoRespostaChecklist>(entity =>
            {
                entity.ToTable("SAG_RELMOVRSPCHKLST", "SAGAYARDDEV");
                entity.HasKey(e => e.IdcMovimentacaoRespostaChecklist);
                entity.Property(e => e.IdcMovimentacaoRespostaChecklist).HasColumnName("IDCMOVRSPCHKLST");
                entity.Property(e => e.IdcPerguntaRespostaChecklist).HasColumnName("IDCRELPERRSP");
                entity.Property(e => e.IdcCabecalhoCheckList).HasColumnName("IDCMOVCHKLST");
                entity.Property(e => e.TextoObservacao).HasColumnName("TXTOBS");
            });
        }
    }
}
