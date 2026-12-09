import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SprakTilbyder, type Sprak } from '../i18n';
import { ForklaringTilbyder } from '../komponenter/Forklaring';

export function vis(ui: ReactNode, { sti = '/', sprak = 'nb' as Sprak } = {}) {
  return render(
    <SprakTilbyder start={sprak}>
      <MemoryRouter initialEntries={[sti]}>
        <ForklaringTilbyder>{ui}</ForklaringTilbyder>
      </MemoryRouter>
    </SprakTilbyder>,
  );
}
