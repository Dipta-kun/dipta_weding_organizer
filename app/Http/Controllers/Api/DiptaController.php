<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DiptaController extends Controller
{
    private $tables = ['services', 'packages', 'portfolio', 'testimonials', 'inquiries', 'chats', 'users'];

    public function upload(Request $request)
    {
        if (!$request->hasFile('image')) {
            return response()->json(['error' => 'No file uploaded'], 400);
        }

        $file = $request->file('image');
        $filename = $file->getClientOriginalName();
        $uniqueSuffix = time() . '-' . mt_rand(1000000, 9999999);
        $name = 'image-' . $uniqueSuffix . '.' . $file->getClientOriginalExtension();

        $file->move(public_path('images'), $name);

        return response()->json(['url' => '/images/' . $name]);
    }

    public function getAll($table)
    {
        if (!in_array($table, $this->tables)) {
            return response()->json(['error' => 'Invalid table'], 400);
        }

        $rows = DB::table($table)->get();

        foreach ($rows as $r) {
            if ($table === 'packages' && is_string($r->features)) {
                $r->features = json_decode($r->features);
            }
            if ($table === 'chats' && is_string($r->messages)) {
                $r->messages = json_decode($r->messages);
            }
            if ($table === 'portfolio' && isset($r->images) && is_string($r->images)) {
                $r->images = json_decode($r->images);
            }
            if ($table === 'inquiries') {
                $r->read = $r->is_read ? true : false;
            }
        }

        return response()->json($rows);
    }

    public function getOne($table, $id)
    {
        if (!in_array($table, $this->tables)) {
            return response()->json(['error' => 'Invalid table'], 400);
        }

        $row = DB::table($table)->where('id', $id)->first();
        if (!$row) return response()->json(['error' => 'Not found'], 404);

        if ($table === 'packages' && is_string($row->features)) {
            $row->features = json_decode($row->features);
        }
        if ($table === 'chats' && is_string($row->messages)) {
            $row->messages = json_decode($row->messages);
        }
        if ($table === 'portfolio' && isset($row->images) && is_string($row->images)) {
            $row->images = json_decode($row->images);
        }
        if ($table === 'inquiries') {
            $row->read = $row->is_read ? true : false;
        }

        return response()->json($row);
    }

    public function create(Request $request, $table)
    {
        if (!in_array($table, $this->tables)) {
            return response()->json(['error' => 'Invalid table'], 400);
        }

        $data = $request->all();
        if (!isset($data['id'])) {
            $data['id'] = uniqid() . substr(str_shuffle("0123456789abcdefghijklmnopqrstuvwxyz"), 0, 5);
        }

        if ($table === 'packages' && isset($data['features'])) {
            $data['features'] = json_encode($data['features']);
        }
        if ($table === 'chats' && isset($data['messages'])) {
            $data['messages'] = json_encode($data['messages']);
        }
        if ($table === 'portfolio' && isset($data['images'])) {
            $data['images'] = json_encode($data['images']);
        }
        
        if ($table === 'inquiries' && isset($data['read'])) {
            $data['is_read'] = $data['read'] ? 1 : 0;
            unset($data['read']);
        }

        if ($table === 'chats' && isset($data['userId']) && ($data['userId'] === 'guest' || $data['userId'] === '')) {
            $data['userId'] = null;
        }

        if (in_array($table, ['inquiries', 'testimonials'])) {
            if (isset($data['package']) && ($data['package'] === '' || $data['package'] === '-' || $data['package'] === 'null')) {
                $data['package'] = null;
            }
        }

        $validColumns = Schema::getColumnListing($table);
        $filteredData = [];
        foreach ($data as $key => $val) {
            if (in_array($key, $validColumns)) {
                if ($val === '') {
                    $filteredData[$key] = null;
                } else {
                    $filteredData[$key] = $this->formatDateTime($val);
                }
            }
        }

        DB::table($table)->insert($filteredData);

        if ($table === 'packages' && isset($filteredData['features']) && is_string($filteredData['features'])) {
            $filteredData['features'] = json_decode($filteredData['features']);
        }
        if ($table === 'chats' && isset($filteredData['messages']) && is_string($filteredData['messages'])) {
            $filteredData['messages'] = json_decode($filteredData['messages']);
        }
        if ($table === 'portfolio' && isset($filteredData['images']) && is_string($filteredData['images'])) {
            $filteredData['images'] = json_decode($filteredData['images']);
        }

        return response()->json($filteredData, 201);
    }

    public function update(Request $request, $table, $id)
    {
        if (!in_array($table, $this->tables)) {
            return response()->json(['error' => 'Invalid table'], 400);
        }

        $data = $request->all();

        if ($table === 'packages' && isset($data['features'])) {
            $data['features'] = json_encode($data['features']);
        }
        if ($table === 'chats' && isset($data['messages'])) {
            $data['messages'] = json_encode($data['messages']);
        }
        if ($table === 'portfolio' && isset($data['images'])) {
            $data['images'] = json_encode($data['images']);
        }

        if ($table === 'inquiries' && isset($data['read'])) {
            $data['is_read'] = $data['read'] ? 1 : 0;
            unset($data['read']);
        }

        if ($table === 'chats' && isset($data['userId']) && ($data['userId'] === 'guest' || $data['userId'] === '')) {
            $data['userId'] = null;
        }

        if (in_array($table, ['inquiries', 'testimonials'])) {
            if (isset($data['package']) && ($data['package'] === '' || $data['package'] === '-' || $data['package'] === 'null')) {
                $data['package'] = null;
            }
        }

        $validColumns = Schema::getColumnListing($table);
        $filteredData = [];
        foreach ($data as $key => $val) {
            if (in_array($key, $validColumns) && $key !== 'id') {
                if ($val === '') {
                    $filteredData[$key] = null;
                } else {
                    $filteredData[$key] = $this->formatDateTime($val);
                }
            }
        }

        if (count($filteredData) > 0) {
            DB::table($table)->where('id', $id)->update($filteredData);
        }

        return response()->json(['success' => true, 'id' => $id]);
    }

    public function destroy($table, $id)
    {
        if (!in_array($table, $this->tables)) {
            return response()->json(['error' => 'Invalid table'], 400);
        }

        DB::table($table)->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    public function sync()
    {
        $result = [];
        foreach ($this->tables as $table) {
            $rows = DB::table($table)->get();
            foreach ($rows as $r) {
                if ($table === 'packages' && is_string($r->features)) {
                    $r->features = json_decode($r->features);
                }
                if ($table === 'chats' && is_string($r->messages)) {
                    $r->messages = json_decode($r->messages);
                }
                if ($table === 'portfolio' && isset($r->images) && is_string($r->images)) {
                    $r->images = json_decode($r->images);
                }
                if ($table === 'inquiries') {
                    $r->read = $r->is_read ? true : false;
                }
            }
            $result[$table] = $rows;
        }

        $compRows = DB::table('company')->where('id', '1')->first();
        if ($compRows) {
            $result['company'] = is_string($compRows->data) ? json_decode($compRows->data) : $compRows->data;
        }

        return response()->json($result);
    }

    public function adminLogin(Request $request)
    {
        $email = $request->input('email');
        $password = $request->input('password');

        $row = DB::table('admin')->where('email', $email)->where('password', $password)->first();
        if ($row) {
            return response()->json($row);
        }
        return response()->json(['error' => 'Invalid credentials'], 401);
    }

    public function adminProfile()
    {
        $row = DB::table('admin')->first();
        return response()->json($row);
    }

    public function adminUpdateProfile(Request $request, $id)
    {
        $name = $request->input('name');
        $email = $request->input('email');
        $password = $request->input('password');

        $data = ['name' => $name, 'email' => $email];
        if ($password) {
            $data['password'] = $password;
        }

        DB::table('admin')->where('id', $id)->update($data);
        return response()->json(['success' => true]);
    }

    public function companyInfo()
    {
        $row = DB::table('company')->where('id', '1')->first();
        if ($row) {
            return response()->json(is_string($row->data) ? json_decode($row->data) : $row->data);
        }
        return response()->json(new \stdClass());
    }

    public function companyUpdate(Request $request)
    {
        $data = json_encode($request->all());
        DB::table('company')->updateOrInsert(
            ['id' => '1'],
            ['data' => $data]
        );
        return response()->json(['success' => true]);
    }

    private function formatDateTime($value)
    {
        if (is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/', $value)) {
            try {
                $date = new \DateTime($value);
                return $date->format('Y-m-d H:i:s');
            } catch (\Exception $e) {
                return $value;
            }
        }
        return $value;
    }
}
