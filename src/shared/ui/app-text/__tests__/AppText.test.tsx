import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { AppText } from '../AppText';

describe('AppText', () => {
  it('자식 텍스트를 렌더링한다', async () => {
    await render(<AppText>안녕하세요</AppText>);
    expect(screen.getByText('안녕하세요')).toBeOnTheScreen();
  });

  it('typography/colorToken prop 지정 시에도 자식 텍스트를 그대로 렌더링한다', async () => {
    await render(
      <AppText typography="title1" colorToken="secondary">
        타이틀
      </AppText>,
    );
    expect(screen.getByText('타이틀')).toBeOnTheScreen();
  });
});
