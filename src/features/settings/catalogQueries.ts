import { graphql } from '../../gql'

export const ReferralTypesCatalogQuery = graphql(`
  query ReferralTypesCatalog {
    tiposEncaminhamento(first: 100, orderBy: ["codigo"]) {
      totalCount
      edges { node { id uuid codigo nome ativo descricao } }
    }
  }
`)

export const CreateTipoEncaminhamentoMutation = graphql(`
  mutation CreateTipoEncaminhamentoCat($input: CreateTipoEncaminhamentoMutationInput!) {
    createTipoEncaminhamento(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateTipoEncaminhamentoMutation = graphql(`
  mutation UpdateTipoEncaminhamentoCat($input: UpdateTipoEncaminhamentoMutationInput!) {
    updateTipoEncaminhamento(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTipoEncaminhamentoMutation = graphql(`
  mutation DeleteTipoEncaminhamentoCat($input: DeleteTipoEncaminhamentoMutationInput!) {
    deleteTipoEncaminhamento(input: $input) { clientMutationId internalId }
  }
`)

export const TicketFlagsCatalogQuery = graphql(`
  query TicketFlagsCatalog {
    ticketFlags(first: 100, orderBy: ["codigo"]) {
      totalCount
      edges { node { id uuid codigo nome ativo descricao } }
    }
  }
`)

export const CreateTicketFlagMutation = graphql(`
  mutation CreateTicketFlagCat($input: CreateTicketFlagMutationInput!) {
    createTicketFlag(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateTicketFlagMutation = graphql(`
  mutation UpdateTicketFlagCat($input: UpdateTicketFlagMutationInput!) {
    updateTicketFlag(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTicketFlagMutation = graphql(`
  mutation DeleteTicketFlagCat($input: DeleteTicketFlagMutationInput!) {
    deleteTicketFlag(input: $input) { clientMutationId internalId }
  }
`)

export const TicketCategoriesCatalogQuery = graphql(`
  query TicketCategoriesCatalog {
    ticketCategories(first: 100, orderBy: ["codigo"]) {
      totalCount
      edges { node { id uuid codigo nome ativo descricao parent { id } } }
    }
  }
`)

export const CreateTicketCategoryMutation = graphql(`
  mutation CreateTicketCategoryCat($input: CreateTicketCategoryMutationInput!) {
    createTicketCategory(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateTicketCategoryMutation = graphql(`
  mutation UpdateTicketCategoryCat($input: UpdateTicketCategoryMutationInput!) {
    updateTicketCategory(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTicketCategoryMutation = graphql(`
  mutation DeleteTicketCategoryCat($input: DeleteTicketCategoryMutationInput!) {
    deleteTicketCategory(input: $input) { clientMutationId internalId }
  }
`)

export const TicketChannelsCatalogQuery = graphql(`
  query TicketChannelsCatalog {
    ticketChannels(first: 100, orderBy: ["codigo"]) {
      totalCount
      edges { node { id uuid codigo nome ativo descricao } }
    }
  }
`)

export const CreateTicketChannelMutation = graphql(`
  mutation CreateTicketChannelCat($input: CreateTicketChannelMutationInput!) {
    createTicketChannel(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateTicketChannelMutation = graphql(`
  mutation UpdateTicketChannelCat($input: UpdateTicketChannelMutationInput!) {
    updateTicketChannel(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTicketChannelMutation = graphql(`
  mutation DeleteTicketChannelCat($input: DeleteTicketChannelMutationInput!) {
    deleteTicketChannel(input: $input) { clientMutationId internalId }
  }
`)

export const TicketPrioritiesCatalogQuery = graphql(`
  query TicketPrioritiesCatalog {
    ticketPriorities(first: 100, orderBy: ["codigo"]) {
      totalCount
      edges { node { id uuid codigo nome ativo ordem } }
    }
  }
`)

export const CreateTicketPriorityMutation = graphql(`
  mutation CreateTicketPriorityCat($input: CreateTicketPriorityMutationInput!) {
    createTicketPriority(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateTicketPriorityMutation = graphql(`
  mutation UpdateTicketPriorityCat($input: UpdateTicketPriorityMutationInput!) {
    updateTicketPriority(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTicketPriorityMutation = graphql(`
  mutation DeleteTicketPriorityCat($input: DeleteTicketPriorityMutationInput!) {
    deleteTicketPriority(input: $input) { clientMutationId internalId }
  }
`)

export const PepModulesCatalogQuery = graphql(`
  query PepModulesCatalog {
    modulosPep(first: 100, orderBy: ["codigo"]) {
      totalCount
      edges { node { id uuid codigo nome ativo descricao ordem duracaoSemanas } }
    }
  }
`)

export const CreateModuloPepMutation = graphql(`
  mutation CreateModuloPepCat($input: CreateModuloPEPMutationInput!) {
    createModuloPep(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateModuloPepMutation = graphql(`
  mutation UpdateModuloPepCat($input: UpdateModuloPEPMutationInput!) {
    updateModuloPep(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteModuloPepMutation = graphql(`
  mutation DeleteModuloPepCat($input: DeleteModuloPEPMutationInput!) {
    deleteModuloPep(input: $input) { clientMutationId internalId }
  }
`)

export const TicketInvolvedPartiesCatalogQuery = graphql(`
  query TicketInvolvedPartiesCatalog {
    ticketInvolvedParties(first: 100, orderBy: ["codigo"]) {
      totalCount
      edges { node { id uuid codigo nome ativo descricao } }
    }
  }
`)

export const CreateTicketInvolvedPartyMutation = graphql(`
  mutation CreateTicketInvolvedPartyCat($input: CreateTicketInvolvedPartyMutationInput!) {
    createTicketInvolvedParty(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateTicketInvolvedPartyMutation = graphql(`
  mutation UpdateTicketInvolvedPartyCat($input: UpdateTicketInvolvedPartyMutationInput!) {
    updateTicketInvolvedParty(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTicketInvolvedPartyMutation = graphql(`
  mutation DeleteTicketInvolvedPartyCat($input: DeleteTicketInvolvedPartyMutationInput!) {
    deleteTicketInvolvedParty(input: $input) { clientMutationId internalId }
  }
`)

export const TicketAttachmentTypesCatalogQuery = graphql(`
  query TicketAttachmentTypesCatalog {
    ticketAttachmentType(first: 100) { edges { node { id ticketAttachmentType ticketGeneralType isAutogenerated validityTo } } }
  }
`)

export const CreateTicketAttachmentTypeMutation = graphql(`
  mutation CreateTicketAttachmentTypeCat($input: CreateTicketAttachmentTypeMutationInput!) {
    createTicketAttachmentType(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateTicketAttachmentTypeMutation = graphql(`
  mutation UpdateTicketAttachmentTypeCat($input: UpdateTicketAttachmentTypeMutationInput!) {
    updateTicketAttachmentType(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTicketAttachmentTypeMutation = graphql(`
  mutation DeleteTicketAttachmentTypeCat($input: DeleteTicketAttachmentTypeMutationInput!) {
    deleteTicketAttachmentType(input: $input) { clientMutationId internalId }
  }
`)
