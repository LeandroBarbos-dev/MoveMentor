<?php

require_once './controllers/CorridaController.php';

$corridaController = new CorridaController();

header('Content-Type: application/json');

// Roteamento das ações

$method = $_SERVER['REQUEST_METHOD'];
switch ($method) {
    case 'GET':
        // Verificar se a URL corresponde à rota para autenticação
       

        // Caso de consulta de usuário por ID
        if (isset($requestUri[1]) && $requestUri[1] == 'byid' && isset($requestUri[2])) {
           // echo "Estamos por id...<br>"; // Depuração
            $corrida = $corridaController->getById($requestUri[2]);
            echo json_encode($corrida ?: ['message' => 'Corrida não encontrado']);
            break;
        }
        
        if (isset($requestUri[1]) && $requestUri[1] == 'bydate' && isset($requestUri[2]) && isset($requestUri[3])) {
           // echo "Estamos por id...<br>"; // Depuração
            $corrida = $corridaController->getByDate($requestUri[2], $requestUri[3]);
            echo json_encode($corrida ?: null);
            break;
        }

        // Caso de consulta de usuários por nome
        if (isset($requestUri[1]) && $requestUri[1] == 'byname' && isset($requestUri[2])) {
            //echo "Estamos por nome...<br>"; // Depuração
            $corrida = $corridaController->getAllByName($requestUri[2]);
            echo json_encode($corrida);
            break;
        }
        
        if (isset($requestUri[1]) && $requestUri[1] == 'usu' && isset($requestUri[2])) {
            //echo "Estamos por nome...<br>"; // Depuração
            $corrida = $corridaController->getAllByUsu($requestUri[2]);
            echo json_encode($corrida);
            break;
        }

       

        // Caso de consulta de todos os usuários
        //echo "Estamos tudo...<br>"; // Depuração
        
        $corrida = $corridaController->getAll();
        echo json_encode($corrida);
        break;

    case 'POST':
        // Caso de registro de novo usuário
        $data = json_decode(file_get_contents("php://input"));
        $id = $corridaController->registrar($data->IDUsuario, $data->Descricao, $data->Distancia, $data->Tempo, $data->DataRealizada, $data->Calorias);
        echo json_encode($id);
        break;

    case 'PUT':
        // Caso de atualização de usuário
        $data = json_decode(file_get_contents("php://input"));
        $result = $corridaController->update($data->IDCorrida, $data->IDUsuario, $data->Descricao, $data->Distancia, $data->Tempo, $data->DataRealizada, $data->Calorias);
        echo json_encode(['message' => $result ? 'Corrida atualizado com sucesso' : 'Erro ao atualizar Corrida']);
        break;

    case 'DELETE':
        // Caso de exclusão de usuário
        
        if (isset($requestUri[1])) {
           // echo "Estamos por id...<br>"; // Depuração
            $corrida = $corridaController->delete($requestUri[1]);
            echo json_encode($corrida ?: ['message' => 'Corrida não encontrado']);
            break;
        }
        
        $data = json_decode(file_get_contents("php://input"));
        $result = $corridaController->delete($data->IDCorrida);
        echo json_encode(['message' => $result ? 'Corrida deletado com sucesso' : 'Erro ao deletar Corrida']);
        break;

    default:
        echo json_encode(['message' => 'Método não suportado']);
        break;
}
?>
