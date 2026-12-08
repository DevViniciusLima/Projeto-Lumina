package com.lumina.api.controller;

import com.lumina.api.model.Cliente;
import com.lumina.api.repository.ClienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = "*")
public class ClienteController {

    @Autowired
    private ClienteRepository repository;

    @GetMapping
    public List<Cliente> listar() {
        return repository.findAll();
    }

    @PostMapping
    public Cliente criar(@RequestBody Cliente cliente) {
        return repository.save(cliente);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cliente> atualizar(@PathVariable Long id, @RequestBody Cliente dados) {
        return repository.findById(id)
                .map(cliente -> {
                    cliente.setNome(dados.getNome());
                    cliente.setTelefone(dados.getTelefone());
                    cliente.setCpf(dados.getCpf());
                    return ResponseEntity.ok(repository.save(cliente));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        if (repository.existsById(id)) {
            try {
                repository.deleteById(id);
                return ResponseEntity.noContent().build();
            } catch (org.springframework.dao.DataIntegrityViolationException e) {
                return ResponseEntity.badRequest().body("Não é possível excluir este cliente pois existem vendas vinculadas a ele.");
            }
        }
        return ResponseEntity.notFound().build();
    }
}