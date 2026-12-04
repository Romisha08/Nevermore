import { describe, expect, it } from 'vitest'

import { MAX_NAME_LENGTH, checkName, nameLength, normaliseName } from './names'

describe('name rules (REQ-P03-02, P03-03)', () => {
  it('trims and collapses spaces', () => {
    expect(normaliseName('  Ada   Lovelace ')).toBe('Ada Lovelace')
  })

  it.each(['Zoë', 'José', 'Łucja', 'Siân', 'Mary-Jane', "O'Neil", 'Noor 2', 'Ада', '小明', 'Zoe\u0308'])('accepts %s', (name) => {
    expect(checkName(name, [])).toBe('ok')
  })

  it('composes decomposed letters so "Zoë" counts as one name', () => {
    expect(normaliseName('Zoe\u0308')).toBe('Zoë')
    expect(checkName('Zoe\u0308', ['ZOË'])).toBe('taken')
  })

  it.each(['<b>', 'a/b', 'Ada🙂', 'tab\tname\u0007', '---', "''"])('rejects %j as characters', (name) => {
    expect(checkName(name, [])).toBe('characters')
  })

  it('reports empty names', () => {
    expect(checkName('', [])).toBe('empty')
    expect(checkName('    ', [])).toBe('empty')
  })

  it('allows exactly 20 characters and refuses 21', () => {
    expect(checkName('a'.repeat(MAX_NAME_LENGTH), [])).toBe('ok')
    expect(checkName('a'.repeat(MAX_NAME_LENGTH + 1), [])).toBe('too-long')
    expect(nameLength('小明小明')).toBe(4)
  })

  it('refuses a name already on the device, ignoring case and extra spaces', () => {
    expect(checkName('ada', ['Ada'])).toBe('taken')
    expect(checkName(' Ada  Byron ', ['ada byron'])).toBe('taken')
    expect(checkName('Adam', ['Ada'])).toBe('ok')
  })
})
