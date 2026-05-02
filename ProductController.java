package com.example.stockapp.controller;

import com.example.stockapp.model.Product;
import com.example.stockapp.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<List<Product>> getProducts(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        List<Product> products = productService.getProductsByUserId(userId);
        return ResponseEntity.ok(products);
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody Map<String, Object> productData, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        String name = (String) productData.get("name");
        Integer quantity = Integer.valueOf(productData.get("quantity").toString());
        Double price = Double.valueOf(productData.get("price").toString());
        String category = (String) productData.get("category");

        Product product = productService.createProduct(name, quantity, price, category, userId);
        return ResponseEntity.ok(product);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, @RequestBody Map<String, Object> productData, Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            String name = (String) productData.get("name");
            Integer quantity = Integer.valueOf(productData.get("quantity").toString());
            Double price = Double.valueOf(productData.get("price").toString());
            String category = (String) productData.get("category");

            Product product = productService.updateProduct(id, userId, name, quantity, price, category);
            return ResponseEntity.ok(Map.of("message", "Product updated"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id, Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            productService.deleteProduct(id, userId);
            return ResponseEntity.ok(Map.of("message", "Product deleted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<Product>> getAlerts(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        List<Product> alerts = productService.getLowStockAlerts(userId);
        return ResponseEntity.ok(alerts);
    }
}