<div align="center">
  <h1>💡 Lumina</h1>
  <p><strong>Seu comércio sem papel e com clareza das vendas em suas mãos.</strong></p>
  
  ![Status](https://img.shields.io/badge/Status-Conclu%C3%ADdo-brightgreen)
  ![Java](https://img.shields.io/badge/Java-17+-blue)
  ![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.x-green)
  ![React](https://img.shields.io/badge/React-18.x-blue)
  ![MySQL](https://img.shields.io/badge/MySQL-8.0-orange)
</div>

---

## 📖 Sobre o Projeto

O **Lumina** nasceu com o propósito de facilitar a venda e controle de estoque de maneira fácil e eficaz.
Visando evitar o desperdício de produtos, na qual impactará no lucro dos comércios.
Com um layout simples e amigável, para evitar o uso de papel e caneta.

Com o Lumina, o comerciante tem o controle total do seu negócio na palma da mão, de forma simples, rápida e eficaz.

## Alinhamento com os ODS

O projeto está diretamente alinhado aos seguintes Objetivos de Desenvolvimento Sustentável (ODS) da ONU:

- **ODS 8 (Trabalho Decente e Crescimento Econômico):** Ao digitalizar o pequeno comércio, damos ferramentas para que ele cresça de forma sustentável e competitiva.
- **ODS 10 (Redução das Desigualdades):** Democratizamos o acesso à tecnologia de gestão, que antes era restrita a grandes empresas, permitindo que micro e pequenos negócios locais sobrevivam e prosperem.

## Funcionalidades Principais

- [x] **Dashboard Inteligente:** Gráfico de evolução de vendas e cartões de resumo.
- [x] **Controle de Validade e Descontos:** Alerta visual para produtos que vencem em até 30 dias e aplicação automática de 30% de desconto para evitar perdas.
- [x] **Gestão de Estoque:** Baixa automática de produtos no momento da venda e bloqueio de vendas sem estoque.
- [x] **PDV (Caixa):** Carrinho de compras dinâmico com cálculo de total em tempo real e seleção de clientes.
- [x] **CRUDs Completos:** Cadastro, edição, listagem e exclusão de Produtos, Categorias e Clientes.
- [x] **Segurança de Dados:** Proteção contra exclusão de itens que possuem relacionamentos (Foreign Keys), com tratamento amigável de erros.
- [x] **Design Responsivo:** Interface adaptável para computadores e celulares (Mobile-First).

## Tecnologias Utilizadas

O projeto foi construído com uma arquitetura robusta, dividida em três camadas:

**Backend:**

- Java 17+
- Spring Boot (Web, Data JPA)
- Validação de regras de negócio no servidor

**Banco de Dados:**

- MySQL 8.0
- Modelagem relacional com Integridade Referencial

**Frontend:**

- ReactJS (Vite)
- React Router Dom (Navegação SPA)
- React-Bootstrap (Estilização e Responsividade)
- Recharts (Gráficos)
- Axios (Consumo de API)

## 🚀 Como executar o projeto localmente

### Pré-requisitos

- Java JDK 17+ instalado
- Node.js instalado
- MySQL rodando na porta 3306

### 1. Configurando o Banco de Dados

Crie um banco de dados no MySQL chamado `lumina`:

```sql
CREATE DATABASE lumina CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
