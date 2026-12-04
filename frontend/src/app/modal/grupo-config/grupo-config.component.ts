import { Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Grupo, UsuarioGrupo } from '../../models/grupo';
import { GrupoService } from '../../services/grupo.service';
import { FirebaseServiceService } from '../../services/firebase-service.service';
import { AuthServiceService } from '../../services/auth-service.service';
import { CarregandoComponent } from '../../shared/carregando/carregando.component';
import { IconeComponent } from '../../shared/icone/icone.component';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { formatarNumero } from '../../shared/dia';

@Component({
  selector: 'app-grupo-config',
  imports: [FormsModule, CarregandoComponent, IconeComponent, AvatarComponent],
  templateUrl: './grupo-config.component.html',
  styleUrl: './grupo-config.component.css'
})
export class GrupoConfigComponent implements OnInit, OnDestroy {
  @Input() grupo!: Grupo | null;
  @Input() usuarioDemo?: boolean;
  /** Id do admin logado (fica fora da lista de membros). */
  @Input() idUsuario?: string;
  @Output() close = new EventEmitter<void>();
  /** Nome, foto ou visibilidade foram salvos. */
  @Output() salvo = new EventEmitter<void>();
  /** Membro removido (id do usuário). */
  @Output() removido = new EventEmitter<string>();

  readonly limiteNome = 30;
  readonly formatarNumero = formatarNumero;
  nome = '';
  previa = '';
  visivel = true;
  img?: File;
  salvando = false;
  erro = '';
  fechando = false;

  membros: UsuarioGrupo[] = [];
  confirmando: string | null = null;
  removendo: string | null = null;

  constructor(private grupoService: GrupoService, private firebaseService: FirebaseServiceService, private authService: AuthServiceService) {}

  ngOnInit() {
    document.body.style.overflow = 'hidden';
    this.nome = this.grupo?.nome ?? '';
    this.previa = this.grupo?.img ?? '';
    this.visivel = this.grupo?.admVisivel ?? true;
    this.membros = (this.grupo?.usuariogrupo ?? [])
      .filter(m => m.id !== this.idUsuario && !m.isAdm)
      .sort((a, b) => a.usuario.localeCompare(b.usuario, 'pt-BR'));
  }

  ngOnDestroy() {
    document.body.style.overflow = '';
    if (this.img && this.previa) URL.revokeObjectURL(this.previa);
  }

  @HostListener('document:keydown.escape')
  fechar() {
    if (this.fechando || this.salvando) return;
    this.fechando = true;
    setTimeout(() => this.close.emit(), 240);
  }

  get alterado(): boolean {
    if (!this.grupo) return false;
    return !!this.img || this.nome.trim() !== this.grupo.nome || this.visivel !== this.grupo.admVisivel;
  }

  get valido(): boolean {
    return this.nome.trim().length >= 4;
  }

  escolherImagem(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (this.img && this.previa) URL.revokeObjectURL(this.previa);
    this.img = file;
    this.previa = URL.createObjectURL(file);
  }

  async salvar() {
    if (!this.grupo || !this.alterado || !this.valido || this.salvando) return;
    if (this.usuarioDemo) {
      this.close.emit();
      setTimeout(() => this.authService.open('cadastro'), 400);
      return;
    }
    this.salvando = true;
    this.erro = '';
    let img = this.grupo.img;
    if (this.img) {
      try {
        img = await this.firebaseService.salvaImagem(this.img, `${this.nome.trim()}-${Date.now()}`);
      } catch {
        this.salvando = false;
        this.erro = 'Não foi possível enviar a foto. Tente outra imagem.';
        return;
      }
    }
    this.grupoService.atualizaGrupo({ id: this.grupo.id, nome: this.nome.trim(), img, admVisivel: this.visivel }).subscribe({
      next: () => {
        this.salvando = false;
        this.salvo.emit();
        this.fechar();
      },
      error: () => {
        this.salvando = false;
        this.erro = 'Não foi possível salvar agora. Tente de novo.';
      }
    });
  }

  pedirRemocao(m: UsuarioGrupo) {
    if (this.usuarioDemo) {
      this.close.emit();
      setTimeout(() => this.authService.open('cadastro'), 400);
      return;
    }
    this.erro = '';
    this.confirmando = m.id;
  }

  remover(m: UsuarioGrupo) {
    if (!this.grupo || this.removendo) return;
    this.removendo = m.id;
    this.grupoService.removerMembro(this.grupo.id, m.id).subscribe({
      next: () => {
        this.removendo = null;
        this.confirmando = null;
        this.membros = this.membros.filter(x => x.id !== m.id);
        this.removido.emit(m.id);
      },
      error: () => {
        this.removendo = null;
        this.erro = `Não foi possível remover ${m.usuario}.`;
      }
    });
  }
}
