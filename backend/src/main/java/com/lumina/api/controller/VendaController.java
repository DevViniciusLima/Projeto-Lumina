package com.lumina.api.controller;

import com.lumina.api.model.ItemVenda;
import com.lumina.api.model.Produto;
import com.lumina.api.model.Venda;
import com.lumina.api.repository.ProdutoRepository;
import com.lumina.api.repository.VendaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/vendas")
@CrossOrigin(origins = "*")
public class VendaController {

    @Autowired
    private VendaRepository vendaRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    // 1. Listar todas as vendas
    @GetMapping
    public List<Venda> listar() {
        return vendaRepository.findAll();
    }

    // 2. Registrar uma nova venda (A MÁGICA ACONTECE AQUI)
    @PostMapping
    public ResponseEntity<?> criar(@RequestBody Venda venda) {
        BigDecimal total = BigDecimal.ZERO;

        // Percorre cada item da venda para calcular o total e baixar o estoque
        for (ItemVenda item : venda.getItens()) {
            Produto produto = produtoRepository.findById(item.getProduto().getId()).orElse(null);
            
            if (produto == null) {
                return ResponseEntity.badRequest().body("Produto não encontrado!");
            }

            // Verifica se tem estoque suficiente
            if (produto.getQuantidadeEstoque() < item.getQuantidade()) {
                return ResponseEntity.badRequest().body("Estoque insuficiente para o produto: " + produto.getNome());
            }

            // Baixa no estoque
            produto.setQuantidadeEstoque(produto.getQuantidadeEstoque() - item.getQuantidade());
            produtoRepository.save(produto);

            // Define o preço unitário no item da venda (pegando do banco ou o que o React mandou)
            BigDecimal precoParaUsar = item.getPrecoUnitario() != null ? item.getPrecoUnitario() : produto.getPreco();
            item.setPrecoUnitario(precoParaUsar);

            // Soma no valor total da venda
            BigDecimal subtotal = precoParaUsar.multiply(new BigDecimal(item.getQuantidade()));
            
            // ESTA LINHA ESTAVA FALTANDO! Agora o total acumula os valores corretamente.
            total = total.add(subtotal);
        }

        venda.setValorTotal(total);
        Venda vendaSalva = vendaRepository.save(venda);
        
        return ResponseEntity.ok(vendaSalva);
    }
    
    // 3. Rota para o Dashboard (Estatísticas para o Gráfico)
    @GetMapping("/estatisticas")
    public ResponseEntity<?> obterEstatisticas() {
        List<Venda> todasVendas = vendaRepository.findAll();
        
        // Soma o valor total de TODAS as vendas
        BigDecimal totalVendido = todasVendas.stream()
                .map(Venda::getValorTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
                
        long quantidadeVendas = todasVendas.size();

        // --- NOVAS REGRAS: Hoje e Mês ---
        java.time.LocalDate hoje = java.time.LocalDate.now();
        java.time.LocalDate inicioMes = hoje.withDayOfMonth(1);

        BigDecimal totalHoje = BigDecimal.ZERO;
        BigDecimal totalMes = BigDecimal.ZERO;

        for (Venda venda : todasVendas) {
            if (venda.getDataVenda() != null) {
                java.time.LocalDate dataVenda = venda.getDataVenda().toLocalDate();
                
                // Se a venda foi hoje
                if (dataVenda.equals(hoje)) {
                    totalHoje = totalHoje.add(venda.getValorTotal());
                }
                
                // Se a venda foi neste mês (do dia 1 até hoje)
                if (!dataVenda.isBefore(inicioMes) && !dataVenda.isAfter(hoje)) {
                    totalMes = totalMes.add(venda.getValorTotal());
                }
            }
        }

        var resumo = new java.util.HashMap<String, Object>();
        resumo.put("totalVendido", totalVendido); // Total Geral
        resumo.put("totalHoje", totalHoje);       // Novo
        resumo.put("totalMes", totalMes);         // Novo
        resumo.put("quantidadeVendas", quantidadeVendas);
        resumo.put("vendas", todasVendas);

        return ResponseEntity.ok(resumo);
    }
}