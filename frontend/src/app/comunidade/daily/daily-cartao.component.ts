import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { IconeComponent } from '../../shared/icone/icone.component';
import { AREAS } from '../../shared/dia';
import { DadosDaily, TipoDaily } from '../../models/daily';
import { infoAreaConteudo } from '../../models/conteudo';

interface Pessoa { nome?: string | null; usuario: string; avatar?: string | null; }

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const LETRAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

function data(iso: string | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

/** "3 dez" */
export function diaCurto(iso: string | undefined): string {
  const d = data(iso);
  return d ? `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}` : '';
}

/**
 * O card de um Daily, no formato de story (9:16). Escala pela largura: o mesmo card serve de miniatura na tela do "+"
 * e ocupa a tela toda no visualizador.
 */
@Component({
  selector: 'ed-daily-cartao',
  standalone: true,
  imports: [AvatarComponent, IconeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dc" [class]="'dc t-' + tipo" [style.--c]="tipo === 'CONTEUDO' ? areaConteudo.cor : null">
      @switch (tipo) {
        @case ('RESUMO_DIA') {
          <span class="dc-marca">enem<i></i>daily · {{ diaCurto(d['dia']) }}</span>
          <b class="dc-titulo">Dia completo!</b>
          <div class="dc-bolhas">
            @for (a of areas; track a.chave) {
              <span class="dc-bolha" [class.erro]="!acertou(a.chave)" [style.--c]="a.cor">
                @if (!acertou(a.chave)) { <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"/></svg> }
              </span>
            }
          </div>
          <div class="dc-linha">
            @if (d['sequencia'] > 0) { <span class="dc-par"><span class="dc-fogo"><ed-icone nome="flame" [tamanho]="64" /></span><b>{{ d['sequencia'] }}</b>{{ d['sequencia'] === 1 ? 'dia' : 'dias' }}</span> }
            <span class="dc-par"><b>+{{ n(d['xp']) }}</b>XP</span>
          </div>
        }

        @case ('DUELO') {
          <span class="dc-marca"><ed-icone nome="swords" [tamanho]="64" />Duelo · {{ diaCurto(d['dia']) }}</span>
          <b class="dc-titulo">{{ d['resultado'] === 'VITORIA' ? 'Vitória!' : d['resultado'] === 'DERROTA' ? 'Derrota' : 'Empate' }}</b>
          <div class="dc-duelo">
            <div class="dc-lado" [class.venceu]="d['resultado'] === 'VITORIA'">
              <span class="dc-coroa"><ed-icone nome="crown" [tamanho]="64" /></span>
              <span class="dc-av"><ed-avatar [valor]="autor?.avatar" [nome]="nomeDe(autor)" [encher]="true" [tamanho]="120" /></span>
              <small>&#64;{{ autor?.usuario }}</small>
              <b>{{ n(d['meuXp']) }}</b>
              <span>{{ d['meusAcertos'] }}/4</span>
            </div>
            <span class="dc-x">×</span>
            <div class="dc-lado" [class.venceu]="d['resultado'] === 'DERROTA'">
              <span class="dc-coroa"><ed-icone nome="crown" [tamanho]="64" /></span>
              <span class="dc-av"><ed-avatar [valor]="d['oponente']?.avatar" [nome]="nomeDe(d['oponente'])" [encher]="true" [tamanho]="120" /></span>
              <small>&#64;{{ d['oponente']?.usuario }}</small>
              <b>{{ n(d['xpOponente']) }}</b>
              <span>{{ d['acertosOponente'] }}/4</span>
            </div>
          </div>
        }

        @case ('SEQUENCIA') {
          <span class="dc-marca">enem<i></i>daily</span>
          <span class="dc-chama"><ed-icone nome="flame" [tamanho]="64" /></span>
          <b class="dc-numero">{{ n(d['dias']) }}</b>
          <span class="dc-sub">{{ d['dias'] === 1 ? 'dia seguido' : 'dias seguidos' }}</span>
          @if (d['maior'] > d['dias']) { <span class="dc-chip"><ed-icone nome="trophy" [tamanho]="64" />Recorde: {{ n(d['maior']) }}</span> }
          @else if (d['dias'] > 1) { <span class="dc-chip ouro"><ed-icone nome="trophy" [tamanho]="64" />Maior sequência</span> }
        }

        @case ('SEMANA') {
          <span class="dc-marca"><ed-icone nome="calendar" [tamanho]="64" />{{ diaCurto(d['inicio']) }} a {{ diaCurto(d['fim']) }}</span>
          <b class="dc-titulo">{{ d['diasAtivos'] }}/7 dias</b>
          <div class="dc-semana">
            @for (s of d['dias']; track s.dia; let i = $index) {
              <div class="dc-dia" [class.vazio]="!s.acertos.length && !s.erros.length">
                <span class="dc-pontos">
                  @for (a of areas; track a.chave) {
                    <i [class.ok]="s.acertos.includes(a.chave)" [class.erro]="s.erros.includes(a.chave)" [style.--c]="a.cor"></i>
                  }
                </span>
                <small>{{ letras[i] }}</small>
              </div>
            }
          </div>
          <div class="dc-totais">
            <span><b>{{ n(d['xp']) }}</b>XP</span>
            <span><b>{{ d['acertos'] }}/{{ d['respondidas'] }}</b>acertos</span>
          </div>
        }

        @case ('PODIO') {
          <span class="dc-marca"><ed-icone nome="medal" [tamanho]="64" />Pódio de {{ nomeDoMes(d['mes']) }}</span>
          <b class="dc-titulo">{{ d['posicao'] }}º lugar</b>
          <span class="dc-grupo">{{ d['grupo'] }}</span>
          <ol class="dc-podio">
            @for (i of ordemPodio; track i) {
              @if (d['podio'][i]; as p) {
                <li class="dc-lugar" [class]="'dc-lugar l' + (i + 1)" [class.eu]="i + 1 === d['posicao']">
                  @if (i === 0) { <span class="dc-coroa"><ed-icone nome="crown" [tamanho]="64" /></span> }
                  <span class="dc-av"><ed-avatar [valor]="p.avatar" [nome]="nomeDe(p)" [encher]="true" [tamanho]="120" /></span>
                  <small>&#64;{{ p.usuario }}</small>
                  <span class="dc-bloco"><b>{{ i + 1 }}</b><em>{{ n(p.xp) }} XP</em></span>
                </li>
              }
            }
          </ol>
        }

        @case ('CONTEUDO') {
          <span class="dc-marca"><ed-icone [nome]="areaConteudo.icone" [tamanho]="64" />{{ areaConteudo.curto }}</span>
          <span class="dc-selo"><ed-icone nome="check" [tamanho]="64" [traco]="3" /></span>
          <b class="dc-titulo dc-assunto">{{ d['assunto'] }}</b>
          @if (d['estudados'] > 0) {
            <span class="dc-chip"><ed-icone nome="book-open" [tamanho]="64" />{{ n(d['estudados']) }} {{ d['estudados'] === 1 ? 'conteúdo estudado' : 'conteúdos estudados' }}</span>
          }
        }
      }
    </div>
  `,
  styles: [`
    :host { display: block; container-type: inline-size; font-family: var(--ed-fonte); color: #FFFFFF; }
    .dc { position: relative; isolation: isolate; overflow: hidden; aspect-ratio: 9 / 16; width: 100%; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4.5cqw; padding: 14cqw 8cqw 12cqw; text-align: center;
      background: radial-gradient(120% 80% at 50% 0%, #3442D8 0%, #2836C6 45%, #1A2290 100%); }
    .dc::before { content: ''; position: absolute; inset: 0; z-index: -1; background-image: radial-gradient(rgba(255, 255, 255, .12) .5cqw, transparent .6cqw); background-size: 6cqw 6cqw; -webkit-mask-image: linear-gradient(to bottom, #000, transparent 65%); mask-image: linear-gradient(to bottom, #000, transparent 65%); }
    .t-SEQUENCIA { background: radial-gradient(120% 80% at 50% 10%, #FF9A3C 0%, #F2661C 50%, #C13A0E 100%); }
    .t-DUELO { background: radial-gradient(120% 80% at 50% 0%, #4B3BD6 0%, #2A2390 50%, #120F4A 100%); }
    .t-PODIO { background: radial-gradient(120% 80% at 50% 0%, #3A2C9C 0%, #22186B 55%, #100B38 100%); }
    .t-CONTEUDO { background: radial-gradient(120% 80% at 50% 0%, color-mix(in srgb, var(--c) 82%, #FFFFFF) 0%, var(--c) 45%, color-mix(in srgb, var(--c) 62%, #000000) 100%); }
    .t-SEMANA { background: radial-gradient(120% 80% at 50% 0%, #2E6FE0 0%, #2142B8 50%, #14246E 100%); }

    ed-icone { width: 1em; height: 1em; }
    ed-icone ::ng-deep .ed-icone { width: 100% !important; height: 100% !important; }
    .dc-marca { position: absolute; top: 7cqw; left: 0; right: 0; display: inline-flex; align-items: center; justify-content: center; gap: 1.6cqw; font-size: 3.6cqw; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: rgba(255, 255, 255, .75); }
    .dc-marca > i { display: inline-block; width: 1.1cqw; height: 1.1cqw; margin: 0 .3cqw; border-radius: 50%; background: #FFD66B; }
    .dc-marca ed-icone { font-size: 4.4cqw; }
    .dc-titulo { font-size: 10cqw; font-weight: 800; letter-spacing: -.035em; line-height: 1.05; }

    .dc-bolhas { display: grid; grid-template-columns: repeat(2, 25cqw); gap: 5cqw; margin: 3cqw 0; }
    .dc-bolha { position: relative; width: 25cqw; height: 25cqw; box-sizing: border-box; border-radius: 50%; border: 1.6cqw solid rgba(255, 255, 255, .95); background: var(--c); box-shadow: 0 3cqw 7cqw -3cqw rgba(0, 0, 0, .55); }
    .dc-bolha.erro { background: rgba(255, 255, 255, .2); border-color: rgba(255, 255, 255, .7); box-shadow: none; }
    .dc-bolha svg { position: absolute; inset: 0; margin: auto; width: 8cqw; height: 8cqw; fill: none; stroke: rgba(255, 255, 255, .75); stroke-width: 2; stroke-linecap: round; }
    .dc-linha { display: flex; align-items: center; justify-content: center; gap: 7cqw; }
    .dc-par { display: inline-flex; align-items: baseline; gap: 1.8cqw; font-size: 4.8cqw; font-weight: 700; color: rgba(255, 255, 255, .85); }
    .dc-par b { font-size: 10cqw; font-weight: 800; letter-spacing: -.03em; color: #FFFFFF; font-variant-numeric: tabular-nums; }
    .dc-fogo { align-self: center; display: grid; place-items: center; width: 10cqw; height: 10cqw; border-radius: 50%; background: #FF7A1A; font-size: 6cqw; box-shadow: 0 0 0 1.2cqw rgba(255, 122, 26, .25); }

    .dc-duelo { width: 100%; display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; gap: 2cqw; margin-top: 4cqw; }
    .dc-lado { position: relative; display: grid; justify-items: center; gap: 1.2cqw; min-width: 0; opacity: .78; }
    .dc-lado.venceu { opacity: 1; }
    .dc-lado .dc-av { width: 26cqw; height: 26cqw; border-radius: 50%; background: #FFFFFF; padding: 1.2cqw; box-sizing: border-box; }
    .dc-lado.venceu .dc-av { background: #FFD66B; box-shadow: 0 0 0 1.4cqw rgba(255, 214, 107, .3); }
    .dc-lado small { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 3.8cqw; font-weight: 700; color: rgba(255, 255, 255, .8); }
    .dc-lado b { font-size: 12cqw; font-weight: 800; letter-spacing: -.03em; line-height: 1; font-variant-numeric: tabular-nums; }
    .dc-lado > span:last-child { font-size: 4cqw; font-weight: 700; color: rgba(255, 255, 255, .7); }
    .dc-coroa { font-size: 8cqw; color: #FFD66B; height: 8cqw; visibility: hidden; }
    .dc-lado.venceu .dc-coroa { visibility: visible; }
    .dc-x { padding-bottom: 14cqw; font-size: 7cqw; font-weight: 700; color: rgba(255, 255, 255, .55); }

    .dc-chama ed-icone ::ng-deep svg { fill: #FFFFFF; }
    .dc-chama { display: grid; place-items: center; width: 34cqw; height: 34cqw; border-radius: 50%; background: rgba(255, 255, 255, .16); font-size: 18cqw; box-shadow: 0 0 0 4cqw rgba(255, 255, 255, .07); }
    .dc-numero { font-size: 34cqw; font-weight: 800; letter-spacing: -.05em; line-height: .9; font-variant-numeric: tabular-nums; }
    .dc-sub { margin-top: -2cqw; font-size: 6.4cqw; font-weight: 700; color: rgba(255, 255, 255, .9); }
    .dc-chip { display: inline-flex; align-items: center; gap: 1.8cqw; margin-top: 3cqw; padding: 2cqw 4cqw; border-radius: 999px; background: rgba(0, 0, 0, .16); font-size: 4cqw; font-weight: 800; }
    .dc-chip ed-icone { font-size: 4.6cqw; }
    .dc-chip.ouro { background: #FFD66B; color: #6B3D00; }

    .dc-semana { width: calc(100% + 8cqw); display: grid; grid-template-columns: repeat(7, 1fr); gap: 1.4cqw; margin: 3cqw -4cqw; }
    .dc-dia { display: grid; justify-items: center; gap: 2cqw; }
    .dc-pontos { display: grid; grid-template-columns: repeat(2, 1fr); gap: .9cqw; padding: 1.4cqw; border-radius: 3cqw; background: rgba(255, 255, 255, .12); }
    .dc-pontos i { width: 4cqw; height: 4cqw; border-radius: 50%; box-shadow: inset 0 0 0 .5cqw rgba(255, 255, 255, .35); }
    .dc-pontos i.ok { background: var(--c); box-shadow: 0 0 0 .4cqw rgba(255, 255, 255, .9); }
    .dc-pontos i.erro { background: rgba(255, 255, 255, .28); box-shadow: none; }
    .dc-dia.vazio .dc-pontos { background: rgba(255, 255, 255, .05); }
    .dc-dia small { font-size: 3.6cqw; font-weight: 800; color: rgba(255, 255, 255, .7); }
    .dc-totais { display: flex; gap: 8cqw; }
    .dc-totais span { display: grid; justify-items: center; font-size: 3.8cqw; font-weight: 700; color: rgba(255, 255, 255, .75); }
    .dc-totais b { font-size: 9cqw; font-weight: 800; letter-spacing: -.03em; color: #FFFFFF; font-variant-numeric: tabular-nums; }

    .dc-grupo { max-width: 100%; margin-top: -2cqw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 4.6cqw; font-weight: 700; color: rgba(255, 255, 255, .8); }
    .dc-podio { list-style: none; margin: 5cqw 0 0; padding: 0; width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); align-items: end; gap: 2cqw; }
    .dc-lugar { display: grid; justify-items: center; gap: 1.2cqw; min-width: 0; }
    .dc-lugar .dc-coroa { visibility: visible; }
    .dc-lugar .dc-av { width: 19cqw; height: 19cqw; border-radius: 50%; background: rgba(255, 255, 255, .9); padding: 1cqw; box-sizing: border-box; }
    .dc-lugar.l1 .dc-av { width: 23cqw; height: 23cqw; }
    .dc-lugar.eu .dc-av { background: #FFD66B; box-shadow: 0 0 0 1.4cqw rgba(255, 214, 107, .35); }
    .dc-lugar small { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 3.4cqw; font-weight: 700; color: rgba(255, 255, 255, .85); }
    .dc-bloco { width: 100%; display: grid; justify-items: center; align-content: start; gap: .6cqw; padding-top: 2.4cqw; border-radius: 3cqw 3cqw 0 0; background: rgba(255, 255, 255, .14); }
    .dc-lugar.l1 .dc-bloco { height: 30cqw; background: rgba(255, 214, 107, .28); }
    .dc-lugar.l2 .dc-bloco { height: 22cqw; }
    .dc-lugar.l3 .dc-bloco { height: 16cqw; }
    .dc-bloco b { font-size: 8cqw; font-weight: 800; line-height: 1; }
    .dc-bloco em { font-style: normal; font-size: 3.2cqw; font-weight: 700; color: rgba(255, 255, 255, .8); }

    .dc-selo { display: grid; place-items: center; width: 30cqw; height: 30cqw; border-radius: 50%; background: #FFFFFF; color: var(--c); font-size: 15cqw; box-shadow: 0 0 0 4cqw rgba(255, 255, 255, .18), 0 4cqw 9cqw -4cqw rgba(0, 0, 0, .5); }
    .dc-assunto { max-width: 100%; margin-top: 3cqw; font-size: 8.6cqw; text-wrap: balance; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; text-shadow: 0 .4cqw 2cqw rgba(0, 0, 0, .18); }
  `]
})
export class DailyCartaoComponent {
  @Input({ required: true }) tipo!: TipoDaily;
  @Input({ required: true }) dados!: DadosDaily;
  /** Quem publicou (no duelo, é o lado esquerdo). */
  @Input() autor: Pessoa | null = null;

  readonly areas = AREAS;
  readonly letras = LETRAS;
  /** No pódio, o 2º fica à esquerda e o 3º à direita do 1º. */
  readonly ordemPodio = [1, 0, 2];
  readonly diaCurto = diaCurto;

  get d(): DadosDaily { return this.dados ?? {}; }
  get areaConteudo() { return infoAreaConteudo(this.d['area'] ?? ''); }

  n(v: unknown): string { return (Number(v) || 0).toLocaleString('pt-BR'); }
  acertou(area: string): boolean { return (this.d['acertos'] ?? []).includes(area); }
  nomeDe(p: Pessoa | null | undefined): string { return p?.nome?.trim() || p?.usuario || ''; }
  nomeDoMes(mes: string | undefined): string { const m = /^\d{4}-(\d{2})/.exec(mes ?? ''); return m ? MESES[+m[1] - 1] : ''; }
}
