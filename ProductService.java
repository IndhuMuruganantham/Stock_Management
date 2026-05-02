package com.example.stockapp.service;

import com.example.stockapp.model.Product;
import com.example.stockapp.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public List<Product> getProductsByUserId(Long userId) {
        return productRepository.findByUserId(userId);
    }

    public Product createProduct(String name, Integer quantity, Double price, String category, Long userId) {
        Product product = new Product(name, quantity, price, category, userId);
        return productRepository.save(product);
    }

    public Optional<Product> getProductByIdAndUserId(Long id, Long userId) {
        return productRepository.findById(id).filter(p -> p.getUserId().equals(userId));
    }

    public Product updateProduct(Long id, Long userId, String name, Integer quantity, Double price, String category) {
        Optional<Product> optionalProduct = getProductByIdAndUserId(id, userId);
        if (optionalProduct.isPresent()) {
            Product product = optionalProduct.get();
            product.setName(name);
            product.setQuantity(quantity);
            product.setPrice(price);
            product.setCategory(category);
            return productRepository.save(product);
        }
        throw new RuntimeException("Product not found");
    }

    public void deleteProduct(Long id, Long userId) {
        Optional<Product> optionalProduct = getProductByIdAndUserId(id, userId);
        if (optionalProduct.isPresent()) {
            productRepository.delete(optionalProduct.get());
        } else {
            throw new RuntimeException("Product not found");
        }
    }

    public List<Product> getLowStockAlerts(Long userId) {
        return productRepository.findByUserIdAndQuantityLessThan(userId, 10);
    }
}