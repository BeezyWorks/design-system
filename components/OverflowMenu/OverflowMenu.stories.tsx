import React from 'react'
import {OverflowMenu} from './OverflowMenu'
import {Stack} from '../Stack'

export default {title: 'Components/OverflowMenu', component: OverflowMenu}

export const Default = () => (
  <Stack direction="row" justify="end" padding="md">
    <OverflowMenu
      items={[
        {key: 'appearance', label: 'Appearance', icon: 'text-size', onPress: () => {}},
        {key: 'share', label: 'Share', icon: 'share', onPress: () => {}},
        {key: 'remove', label: 'Remove', icon: 'delete', destructive: true, onPress: () => {}},
      ]}
    />
  </Stack>
)
