import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { photos, type Invitation } from '@/lib/wedding';

type Stage = 'closed' | 'opening' | 'ready';

export function InvitationExperience({ invitation, onContinue }: { invitation: Invitation; onContinue: () => void }) {
  const [stage, setStage] = useState<Stage>('closed');
  const opening = stage === 'opening';
  const ready = stage === 'ready';

  function openInvitation() {
    setStage(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'ready' : 'opening');
  }

  return (
    <main className={`luxury-invitation editorial-invitation ${opening ? 'is-opening' : ''} ${ready ? 'is-ready' : ''}`}>
      <img className="luxury-backdrop" src={photos[0]} alt="" aria-hidden="true" />
      <div className="luxury-veil" aria-hidden="true" />
      <header className="editorial-invitation-header" aria-label="Ellen e Deividi">
        <span>ELLEN <i>&</i> DEIVIDI</span>
        <span>18 · 07 · 2027</span>
      </header>

      <div className="editorial-invitation-intro">
        <span>COM CARINHO, PREPARAMOS ALGO ESPECIAL</span>
        <h1>Um convite <em>para você</em></h1>
      </div>

      <div className="luxury-scene editorial-scene">
        <div className="luxury-envelope">
          <div className="luxury-envelope-back" />
          <div className="editorial-envelope-lining" aria-hidden="true" />
          <div
            className="luxury-letter"
            onAnimationEnd={(event) => {
              if (opening && event.animationName === 'editorial-letter-rise') setStage('ready');
            }}
          >
            <div className="luxury-letter-inner">
              <span className="luxury-letter-kicker">COM ALEGRIA, CONVIDAMOS</span>
              <div className="luxury-letter-monogram">E <i>&</i> D</div>
              <span className="luxury-letter-line" />
              <span className="luxury-letter-recipient-label">ESTA CARTA É PARA</span>
              <strong>{invitation.name}</strong>
              <p className="luxury-letter-message">
                Existem pessoas que tornam a nossa caminhada mais especial. Você é uma delas! Queremos compartilhar com você um dos dias mais importantes das nossas vidas.
              </p>
              <span className="luxury-letter-date">18 DE JULHO DE 2027 · 16 HORAS</span>
              <p className="luxury-letter-welcome">
                {invitation.kind === 'individual' ? 'Será uma alegria ter você conosco.' : 'Será uma alegria ter vocês conosco.'}
              </p>
              <span className="luxury-letter-signature">Ellen & Deividi</span>
            </div>
          </div>
          <div className="editorial-envelope-side editorial-envelope-side-left" aria-hidden="true" />
          <div className="editorial-envelope-side editorial-envelope-side-right" aria-hidden="true" />
          <div className="luxury-envelope-front" />
          <div className="luxury-envelope-flap" />
          <img className="luxury-wax-seal" src="/seal-ed.svg" alt="Lacre de cera dourada com o monograma E e D" />
        </div>
      </div>

      {!ready ? (
        <button className="luxury-open editorial-invitation-action" type="button" onClick={openInvitation} disabled={opening}>
          <span>{opening ? 'ABRINDO SEU CONVITE' : 'ABRIR MEU CONVITE'}</span>
          {!opening && <ArrowUpRight size={16} aria-hidden="true" />}
        </button>
      ) : (
        <button className="luxury-open luxury-next editorial-invitation-action" type="button" onClick={onContinue}>
          <span>CONTINUAR PARA O CONVITE</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      )}
      <p className="editorial-invitation-footer">COM CARINHO, ELLEN & DEIVIDI</p>
    </main>
  );
}
