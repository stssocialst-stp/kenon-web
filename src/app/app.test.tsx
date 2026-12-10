import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { loginAs } from '../test/session'
import { db } from '../mocks/store'

describe('authentication', () => {
  it('redirects to login, rejects a wrong password, then signs in', async () => {
    const user = userEvent.setup()
    renderApp('/individuals')
    expect(await screen.findByRole('heading', { name: 'Bem-vindo de volta' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Nome de utilizador'), 'admin')
    await user.type(screen.getByLabelText('Palavra-passe'), 'errada')
    await user.click(screen.getByRole('button', { name: 'Iniciar sessão' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Nome de utilizador ou palavra-passe incorretos.')

    await user.type(screen.getByLabelText('Palavra-passe'), 'admin123')
    await user.click(screen.getByRole('button', { name: 'Iniciar sessão' }))
    // Goes back to the page that was requested.
    expect(await screen.findByRole('heading', { level: 1, name: 'Indivíduos' })).toBeInTheDocument()
  })

  it('password recovery shows the confirmation screen', async () => {
    const user = userEvent.setup()
    renderApp('/forgot-password')
    await user.type(await screen.findByLabelText('Nome de utilizador'), 'mneto')
    await user.click(screen.getByRole('button', { name: 'Enviar ligação' }))
    expect(await screen.findByRole('heading', { name: 'Verifique o seu correio' })).toBeInTheDocument()
  })
})

describe('shell and rights', () => {
  it('shows the 13 areas to an administrator', async () => {
    loginAs('admin')
    renderApp('/')
    const nav = await screen.findByRole('navigation', { name: 'Menu principal' })
    await waitFor(() => expect(within(nav).getAllByRole('link')).toHaveLength(13))
    expect(await screen.findByText('Indivíduos registados')).toBeInTheDocument()
  })

  it('hides areas and actions the operator has no right for', async () => {
    loginAs('operador')
    renderApp('/individuals')
    const nav = await screen.findByRole('navigation', { name: 'Menu principal' })
    expect(within(nav).queryByRole('link', { name: /Folhas de pagamento/ })).not.toBeInTheDocument()
    await screen.findAllByRole('button', { name: /^Visualizar / })
    expect(screen.queryAllByRole('button', { name: /^Eliminar / })).toHaveLength(0)
    expect(screen.getAllByRole('button', { name: /^Modificar / }).length).toBeGreaterThan(0)
  })
})

describe('individuals', () => {
  it('filters the list by search term', async () => {
    loginAs('admin')
    const target = db.individuals.find((i) => !i.isDeleted && (i.jsonExt as Record<string, unknown>).num_doc_id)!
    const user = userEvent.setup()
    renderApp('/individuals')
    await screen.findAllByRole('button', { name: /^Visualizar / })
    await user.type(screen.getByPlaceholderText('Nome, vulgo ou n.º de identidade'), String((target.jsonExt as Record<string, unknown>).num_doc_id))
    await user.click(screen.getByRole('button', { name: 'Pesquisar' }))
    await waitFor(() => expect(screen.getAllByRole('button', { name: /^Visualizar / })).toHaveLength(1))
    expect(screen.getByRole('link', { name: `${target.firstName} ${target.lastName}` })).toBeInTheDocument()
  })

  it('enrols a person and opens the new record', async () => {
    loginAs('admin')
    const user = userEvent.setup()
    renderApp('/individuals/new')
    await screen.findByRole('heading', { name: 'Inscrever indivíduo', level: 1 })

    await user.click(screen.getByRole('button', { name: 'Inscrever indivíduo' }))
    expect(await screen.findAllByText('Campo obrigatório.')).toHaveLength(5)

    await user.type(screen.getByLabelText(/Nome\(s\) próprio\(s\)/), 'Celeste')
    await user.type(screen.getByLabelText(/Apelido\(s\)/), 'Exemplo')
    await user.selectOptions(screen.getByLabelText(/^Sexo/), 'F')
    await user.type(screen.getByLabelText(/Data de nascimento/), '1988-06-15')
    // District has more than 7 options, so it is the searchable list.
    await waitFor(() => expect(screen.getByLabelText(/^Distrito/).getAttribute('role')).toBe('combobox'))
    await user.click(screen.getByLabelText(/^Distrito/))
    await user.type(screen.getByRole('textbox', { name: 'Pesquisar' }), 'lemba')
    await user.click(screen.getByRole('option', { name: 'Lembá' }))
    expect(screen.getByLabelText(/^Distrito/)).toHaveTextContent('Lembá')
    await user.click(screen.getByRole('button', { name: 'Inscrever indivíduo' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Celeste Exemplo' }, { timeout: 4000 })).toBeInTheDocument()
    expect(screen.getAllByText(/Lembá/).length).toBeGreaterThan(0)
  })

  it('opens a household from the individual record', async () => {
    loginAs('admin')
    const m = db.memberships.find((x) => x.role === 'HEAD')!
    const ind = db.individuals.find((i) => i.uuid === m.individualId)!
    const group = db.groups.find((g) => g.uuid === m.groupId)!
    const user = userEvent.setup()
    renderApp(`/individuals/${ind.uuid}`)
    expect(await screen.findByRole('heading', { level: 1, name: `${ind.firstName} ${ind.lastName}` })).toBeInTheDocument()
    await user.click(await screen.findByRole('link', { name: 'Abrir agregado' }))
    expect(await screen.findByText(group.code)).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Composição familiar' })).toBeInTheDocument()
  })
})
