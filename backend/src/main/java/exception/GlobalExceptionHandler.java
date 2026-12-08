package com.lumina.api.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

@ControllerAdvice
public class GlobalExceptionHandler {

    // Sempre que o banco bloquear uma exclusão, vai cair aqui
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<String> handleDataIntegrityViolation(DataIntegrityViolationException ex) {
        String mensagem = "Não é possível excluir este registro, pois ele está vinculado a outro item no sistema (ex: um produto ou uma venda).";
        
        // Você pode até personalizar a mensagem dependendo do erro no futuro
        return ResponseEntity.badRequest().body(mensagem);
    }
}