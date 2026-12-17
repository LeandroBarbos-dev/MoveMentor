<?php

require_once './controllers/ExercicioController.php';

$exercicioController = new ExercicioController();

header('Content-Type: application/json');

// Roteamento das ações

$method = $_SERVER['REQUEST_METHOD'];
switch ($method) {
    case 'GET':
        // Verificar se a URL corresponde à rota para autenticação
       

        // Caso de consulta de usuário por ID
        if (isset($requestUri[1]) && $requestUri[1] == 'byid' && isset($requestUri[2])) {
           // echo "Estamos por id...<br>"; // Depuração
            $exercicio = $exercicioController->getById($requestUri[2]);
            echo json_encode($exercicio ?: ['message' => 'Exercicio não encontrado']);
            break;
        }

        // Caso de consulta de usuários por nome
        if (isset($requestUri[1]) && $requestUri[1] == 'byname' && isset($requestUri[2])) {
            //echo "Estamos por nome...<br>"; // Depuração
            $exercicio = $exercicioController->getAllByName($requestUri[2]);
            echo json_encode($exercicio);
            break;
        }

       

        // Caso de consulta de todos os usuários
        //echo "Estamos tudo...<br>"; // Depuração
        
        $exercicio = $exercicioController->getAll();
        echo json_encode($exercicio);
        break;

    case 'POST':
        // Caso de registro de novo usuário
        $data = json_decode(file_get_contents("php://input"));
        $id = $exercicioController->registrar($data->Nome, $data->Descricao, $data->IDCategoria, $data->Imagem, $data->Instrucoes);
        echo json_encode(['$IDExercicio' => $id]);
        break;

    case 'PUT':
        // Caso de atualização de usuário
        $data = json_decode(file_get_contents("php://input"));
        $result = $exercicioController->update($data->IDExercicio, $data->Nome, $data->Descricao, $data->IDCategoria, $data->Imagem, $data->Instrucoes);
        echo json_encode(['message' => $result ? 'Exercicio atualizado com sucesso' : 'Erro ao atualizar Exercicio']);
        break;

    case 'DELETE':
        // Caso de exclusão de usuário
        
         if (isset($requestUri[1])) {
           // echo "Estamos por id...<br>"; // Depuração
            $exercicio = $exercicioController->delete($requestUri[1]);
            echo json_encode($exercicio ?: ['message' => 'Corrida não encontrado']);
            break;
        }
        
        $data = json_decode(file_get_contents("php://input"));
        $result = $exercicioController->delete($data->IDExercicio);
        echo json_encode(['message' => $result ? 'Exercicio deletado com sucesso' : 'Erro ao deletar Exercicio']);
        break;

    default:
        echo json_encode(['message' => 'Método não suportado']);
        break;
}
?>
