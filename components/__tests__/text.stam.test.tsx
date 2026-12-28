import React from 'react'
import {StyleSheet, Text as NativeText} from 'react-native'
import TestRenderer, {act} from 'react-test-renderer'
import {DesignSystemProvider} from '../../theme'
import {FontFamily, StamScript, stamFontFamily} from '../../typography'
import {Text} from '../Text'
import {testBrand} from '../../colors/sampleBrands'

const styleOf = (element: React.ReactElement) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      <DesignSystemProvider mode="light" brand={testBrand}>
        {element}
      </DesignSystemProvider>,
    )
  })
  return StyleSheet.flatten(tree.root.findByType(NativeText).props.style)
}

describe('Text in ktav STaM', () => {
  it('has a face for every script', () => {
    expect(Object.keys(stamFontFamily).sort()).toEqual(
      Object.values(StamScript).slice().sort(),
    )
  })

  it('sets the face, at an exact size', () => {
    const style = styleOf(
      <Text stam={StamScript.Sefarad} size={21} lineHeight={40}>
        שמע
      </Text>,
    )
    expect(style).toMatchObject({
      fontFamily: FontFamily.StamSefarad,
      fontWeight: 'normal',
      fontSize: 21,
      lineHeight: 40,
    })
  })
})
